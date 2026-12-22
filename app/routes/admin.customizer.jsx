import {useEffect, useMemo, useRef, useState} from 'react';
import {Form, useFetcher, useLoaderData, useRouteLoaderData} from 'react-router';
import {Footer} from '~/components/Footer';
import {Header} from '~/components/Header';
import {PageTemplate} from '~/components/PageTemplate';
import {PreviewMain} from '~/components/PreviewMain';
import {ThemeStyles} from '~/components/ThemeStyles';
import {CustomizerIcon} from '~/components/customizer/CustomizerIcons';
import {
  COMMON_SECTION_FIELDS,
  FOOTER_SETTINGS,
  HEADER_SETTINGS,
  PAGE_TEMPLATES,
  THEME_SETTINGS,
} from '~/lib/customizer/theme-schema';
import {
  SECTION_TYPES,
  createSection,
  duplicateSection,
  getSectionDefinition,
  isFieldVisible,
  isLockedSection,
} from '~/lib/customizer/schema';
import {
  loadCollections,
  loadSectionData,
} from '~/lib/customizer/load-section-data';
import {loadPreviewData} from '~/lib/customizer/load-preview-data';
import {
  getCustomizerActionDenial,
  requireCustomizerAdmin,
} from '~/lib/customizer/auth';
import {getTheme, saveTheme} from '~/lib/customizer/store';
import {getMainSection, getPageSections, sanitizeTheme} from '~/lib/customizer/theme';

const FIELD_GROUP_ORDER = ['Content', 'Media', 'Layout', 'Colors', 'Visibility'];

/**
 * @type {Route.MetaFunction}
 */
export const meta = () => {
  return [
    {title: 'Hydrogen | Customizer'},
    {name: 'robots', content: 'noindex, nofollow'},
  ];
};

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader({request, context}) {
  const access = await requireCustomizerAdmin(context, request);

  const theme = await getTheme();
  const pageId = 'home';
  const sections = getPageSections(theme, pageId);
  const [sectionData, collections, previewData, cart] = await Promise.all([
    loadSectionData(sections, context.storefront),
    loadCollections(context.storefront),
    loadPreviewData(context.storefront),
    context.cart.get(),
  ]);

  return {
    theme,
    pageId,
    sectionData,
    collections,
    previewData: {...previewData, cart},
    adminEmail: access.email,
  };
}

/**
 * @param {Route.ShouldRevalidateFunctionArgs} args
 */
export function shouldRevalidate({formData, defaultShouldRevalidate}) {
  if (formData?.get('intent') === 'preview') return false;
  return defaultShouldRevalidate;
}

/**
 * @param {Route.ActionArgs} args
 */
export async function action({request, context}) {
  const denial = await getCustomizerActionDenial(context);
  if (denial) return denial;

  const formData = await request.formData();
  const intent = String(formData.get('intent') || '');
  const pageId = String(formData.get('pageId') || 'home');

  if (intent !== 'save' && intent !== 'preview') {
    return {ok: false, error: 'Unknown customizer action'};
  }

  let parsed;
  try {
    parsed = JSON.parse(String(formData.get('theme') || '{}'));
  } catch {
    return {ok: false, error: 'Theme could not be read'};
  }

  try {
    const sanitized = sanitizeTheme(parsed);
    const theme = intent === 'save' ? await saveTheme(sanitized) : sanitized;
    const sections = getPageSections(theme, pageId);
    const [sectionData, previewData, cart] = await Promise.all([
      loadSectionData(sections, context.storefront),
      loadPreviewData(context.storefront),
      context.cart.get(),
    ]);

    return {
      ok: true,
      intent,
      pageId,
      theme,
      sectionData,
      previewData: {...previewData, cart},
    };
  } catch (error) {
    console.error('Customizer action failed', error);
    return {
      ok: false,
      intent,
      error: error instanceof Error ? error.message : 'Customizer update failed',
    };
  }
}

export default function Customizer() {
  const loaderData = useLoaderData();
  const rootData = useRouteLoaderData('root');
  const fetcher = useFetcher();
  const previewFetcher = useFetcher();
  const [theme, setTheme] = useState(loaderData.theme);
  const [savedTheme, setSavedTheme] = useState(loaderData.theme);
  const [pageId, setPageId] = useState(loaderData.pageId || 'home');
  const [sectionData, setSectionData] = useState(loaderData.sectionData);
  const [previewData, setPreviewData] = useState(loaderData.previewData);
  const [selected, setSelected] = useState({kind: 'header'});
  const [previewDevice, setPreviewDevice] = useState('desktop');
  const [mobilePanel, setMobilePanel] = useState('preview');
  const [addingSection, setAddingSection] = useState(false);
  const [openGroups, setOpenGroups] = useState({
    theme: true,
    header: true,
    template: true,
    footer: true,
  });
  const skipPreview = useRef(true);
  const previewFetcherRef = useRef(previewFetcher);
  const collections = loaderData.collections || [];
  previewFetcherRef.current = previewFetcher;

  const page = PAGE_TEMPLATES[pageId] || PAGE_TEMPLATES.home;
  const sections = getPageSections(theme, pageId);
  const selectedSection =
    selected.kind === 'section'
      ? sections.find((section) => section.id === selected.id) || null
      : null;
  const selectedDefinition = selectedSection
    ? getSectionDefinition(selectedSection.type)
    : selected.kind === 'header'
      ? HEADER_SETTINGS
      : selected.kind === 'footer'
        ? FOOTER_SETTINGS
        : selected.kind === 'theme'
          ? THEME_SETTINGS
          : null;
  const selectedSettings =
    selected.kind === 'section'
      ? selectedSection?.settings
      : selected.kind === 'header'
        ? theme.header
        : selected.kind === 'footer'
          ? theme.footer
          : selected.kind === 'theme'
            ? theme.theme
            : {};

  const isSaving = fetcher.state !== 'idle';
  const isPreviewUpdating = previewFetcher.state !== 'idle';
  const isDirty = JSON.stringify(theme) !== JSON.stringify(savedTheme);
  const saveMessage =
    fetcher.data?.ok === true && fetcher.data.intent === 'save'
      ? 'Theme saved'
      : fetcher.data?.error || '';

  const settingsFields = useMemo(() => {
    if (!selectedDefinition) return [];
    const existing = new Set(
      selectedDefinition.fields.map((field) => field.name),
    );
    const fields =
      selected.kind === 'section'
        ? [
            ...selectedDefinition.fields,
            ...COMMON_SECTION_FIELDS.filter((field) => !existing.has(field.name)),
          ]
        : selectedDefinition.fields;
    return fields.filter((field) => isFieldVisible(field, selectedSettings));
  }, [selected.kind, selectedDefinition, selectedSettings]);

  const groupedFields = useMemo(() => {
    const groups = {};
    for (const field of settingsFields) {
      const group = getFieldGroup(field);
      if (!groups[group]) groups[group] = [];
      groups[group].push(field);
    }
    return FIELD_GROUP_ORDER.filter((group) => groups[group]?.length).map(
      (group) => ({group, fields: groups[group]}),
    );
  }, [settingsFields]);

  useEffect(() => {
    if (fetcher.data?.ok && fetcher.data.theme) {
      setTheme(fetcher.data.theme);
      setSavedTheme(fetcher.data.theme);
      setSectionData(fetcher.data.sectionData || {});
      setPreviewData(fetcher.data.previewData || previewData);
    }
  }, [fetcher.data]);

  useEffect(() => {
    if (previewFetcher.data?.ok) {
      if (previewFetcher.data.sectionData) {
        setSectionData(previewFetcher.data.sectionData);
      }
      if (previewFetcher.data.previewData) {
        setPreviewData(previewFetcher.data.previewData);
      }
    }
  }, [previewFetcher.data]);

  useEffect(() => {
    if (skipPreview.current) {
      skipPreview.current = false;
      return;
    }

    const timeout = setTimeout(() => {
      previewFetcherRef.current.submit(
        {
          intent: 'preview',
          pageId,
          theme: JSON.stringify(sanitizeTheme(theme)),
        },
        {method: 'post', action: '/admin/customizer'},
      );
    }, 250);

    return () => clearTimeout(timeout);
  }, [theme, pageId]);

  function updateSelectedSettings(name, value) {
    if (selected.kind === 'section' && selectedSection) {
      setTheme((current) => ({
        ...current,
        pages: {
          ...current.pages,
          [pageId]: {
            sections: current.pages[pageId].sections.map((section) =>
              section.id === selectedSection.id
                ? {
                    ...section,
                    settings: {...section.settings, [name]: value},
                  }
                : section,
            ),
          },
        },
      }));
      return;
    }

    if (selected.kind === 'header' || selected.kind === 'footer' || selected.kind === 'theme') {
      setTheme((current) => ({
        ...current,
        [selected.kind]: {
          ...current[selected.kind],
          [name]: value,
        },
      }));
    }
  }

  function updatePageSections(updater) {
    setTheme((current) => ({
      ...current,
      pages: {
        ...current.pages,
        [pageId]: {
          sections: updater(current.pages[pageId].sections),
        },
      },
    }));
  }

  function addSection(type) {
    const section = createSection(type);
    updatePageSections((current) => [...current, section]);
    setSelected({kind: 'section', id: section.id});
    setAddingSection(false);
    setMobilePanel('settings');
  }

  function duplicateSelectedSection(id) {
    const section = sections.find((item) => item.id === id);
    if (!section || isLockedSection(section.type)) return;
    const copy = duplicateSection(section);
    updatePageSections((current) => {
      const index = current.findIndex((item) => item.id === id);
      const next = [...current];
      next.splice(index + 1, 0, copy);
      return next;
    });
    setSelected({kind: 'section', id: copy.id});
  }

  function moveSection(id, direction) {
    updatePageSections((current) => {
      const index = current.findIndex((section) => section.id === id);
      const nextIndex = index + direction;
      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) {
        return current;
      }

      const next = [...current];
      const [moved] = next.splice(index, 1);
      next.splice(nextIndex, 0, moved);
      return next;
    });
  }

  function removeSection(id) {
    const section = sections.find((item) => item.id === id);
    if (!section || isLockedSection(section.type)) return;

    updatePageSections((current) => {
      const next = current.filter((item) => item.id !== id);
      if (selected.kind === 'section' && selected.id === id) {
        setSelected(
          next[0] ? {kind: 'section', id: next[0].id} : {kind: 'header'},
        );
      }
      return next;
    });
  }

  function changePage(nextPageId) {
    setPageId(nextPageId);
    const nextSections = getPageSections(theme, nextPageId);
    setSelected(
      nextSections[0]
        ? {kind: 'section', id: nextSections[0].id}
        : {kind: 'header'},
    );
    setAddingSection(false);
  }

  function selectItem(nextSelected) {
    setSelected(nextSelected);
    setMobilePanel('settings');
  }

  function saveCurrentTheme() {
    fetcher.submit(
      {
        intent: 'save',
        pageId,
        theme: JSON.stringify(sanitizeTheme(theme)),
      },
      {method: 'post'},
    );
  }

  function toggleGroup(group) {
    setOpenGroups((current) => ({...current, [group]: !current[group]}));
  }

  const mainSection = getMainSection(sections);

  return (
    <div className={`customizer customizer-panel-${mobilePanel}`}>
      <ThemeStyles theme={theme} />

      <header className="customizer-topbar">
        <div className="customizer-topbar-left">
          <a className="customizer-exit" href={page.path}>
            <CustomizerIcon name="exit" />
            <span>Exit</span>
          </a>
          <div className="customizer-brand">
            <strong>Theme editor</strong>
            <span>{page.label}</span>
          </div>
        </div>

        <label className="customizer-page-switcher">
          <span>Page</span>
          <select
            value={pageId}
            onChange={(event) => changePage(event.target.value)}
          >
            {Object.values(PAGE_TEMPLATES).map((template) => (
              <option key={template.id} value={template.id}>
                {template.label}
              </option>
            ))}
          </select>
        </label>

        <div className="customizer-device-switcher" role="group" aria-label="Preview size">
          {[
            {id: 'desktop', label: 'Desktop'},
            {id: 'tablet', label: 'Tablet'},
            {id: 'mobile', label: 'Mobile'},
          ].map((device) => (
            <button
              key={device.id}
              type="button"
              className={previewDevice === device.id ? 'is-active' : ''}
              onClick={() => setPreviewDevice(device.id)}
              aria-label={device.label}
              title={device.label}
            >
              <CustomizerIcon name={device.id} />
            </button>
          ))}
        </div>

        <div className="customizer-topbar-right">
          {isPreviewUpdating ? (
            <span className="customizer-status is-loading">Updating preview</span>
          ) : isDirty ? (
            <span className="customizer-status is-dirty">Unsaved changes</span>
          ) : saveMessage ? (
            <span className="customizer-status is-saved">
              <CustomizerIcon name="check" />
              {saveMessage}
            </span>
          ) : (
            <span className="customizer-status">All changes saved</span>
          )}
          <a className="customizer-ghost-button" href={page.path}>
            <CustomizerIcon name="eye" />
            <span>View store</span>
          </a>
          <button
            type="button"
            className="customizer-primary-button"
            onClick={saveCurrentTheme}
            disabled={isSaving}
          >
            <CustomizerIcon name="save" />
            {isSaving ? 'Saving...' : 'Save'}
          </button>
          <Form method="post" action="/admin/logout">
            <button type="submit" className="customizer-ghost-button">
              Sign out
            </button>
          </Form>
        </div>
      </header>

      <div className="customizer-workspace">
        <div className="customizer-sidebar">
          <SidebarGroup
            title="Theme"
            icon="theme"
            open={openGroups.theme}
            onToggle={() => toggleGroup('theme')}
          >
            <NavItem
              icon="theme"
              label="Theme settings"
              active={selected.kind === 'theme'}
              onClick={() => selectItem({kind: 'theme'})}
            />
          </SidebarGroup>

          <SidebarGroup
            title="Header"
            icon="header"
            open={openGroups.header}
            onToggle={() => toggleGroup('header')}
          >
            <NavItem
              icon="header"
              label="Header"
              hint="Logo, menu, announcement"
              active={selected.kind === 'header'}
              onClick={() => selectItem({kind: 'header'})}
            />
          </SidebarGroup>

          <SidebarGroup
            title="Template"
            icon="template"
            open={openGroups.template}
            onToggle={() => toggleGroup('template')}
          >
            <ol className="customizer-section-list">
              {sections.map((section, index) => {
                const definition = getSectionDefinition(section.type);
                const locked = isLockedSection(section.type);
                const active =
                  selected.kind === 'section' && selected.id === section.id;
                return (
                  <li key={section.id} className={active ? 'is-selected' : ''}>
                    <button
                      type="button"
                      className="customizer-section-select"
                      onClick={() =>
                        selectItem({kind: 'section', id: section.id})
                      }
                    >
                      <span className="customizer-nav-icon">
                        <CustomizerIcon name={section.type} />
                      </span>
                      <span>
                        <strong>{definition?.label || section.type}</strong>
                        <small>
                          {locked ? 'Required section' : `Section ${index + 1}`}
                        </small>
                      </span>
                    </button>
                    <div className="customizer-section-actions">
                      <button
                        type="button"
                        onClick={() => moveSection(section.id, -1)}
                        disabled={index === 0}
                        aria-label="Move section up"
                        title="Move up"
                      >
                        <CustomizerIcon name="up" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSection(section.id, 1)}
                        disabled={index === sections.length - 1}
                        aria-label="Move section down"
                        title="Move down"
                      >
                        <CustomizerIcon name="down" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateSelectedSection(section.id)}
                        disabled={locked}
                        aria-label="Duplicate section"
                        title="Duplicate"
                      >
                        <CustomizerIcon name="copy" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSection(section.id)}
                        disabled={locked}
                        aria-label="Remove section"
                        title="Remove"
                      >
                        <CustomizerIcon name="trash" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ol>

            <button
              type="button"
              className="customizer-add-section"
              onClick={() => setAddingSection((current) => !current)}
            >
              <CustomizerIcon name={addingSection ? 'close' : 'plus'} />
              {addingSection ? 'Close section library' : 'Add section'}
            </button>

            {addingSection ? (
              <div className="customizer-section-library">
                {Object.values(SECTION_TYPES).map((definition) => (
                  <button
                    key={definition.type}
                    type="button"
                    onClick={() => addSection(definition.type)}
                  >
                    <span className="customizer-nav-icon">
                      <CustomizerIcon name={definition.type} />
                    </span>
                    <span>
                      <strong>{definition.label}</strong>
                      <small>{definition.description}</small>
                    </span>
                  </button>
                ))}
              </div>
            ) : null}
          </SidebarGroup>

          <SidebarGroup
            title="Footer"
            icon="footer"
            open={openGroups.footer}
            onToggle={() => toggleGroup('footer')}
          >
            <NavItem
              icon="footer"
              label="Footer"
              hint="Menus, newsletter, social"
              active={selected.kind === 'footer'}
              onClick={() => selectItem({kind: 'footer'})}
            />
          </SidebarGroup>
        </div>

        <section className="customizer-preview">
          <div className="customizer-preview-toolbar">
            <span>Live preview</span>
            <span>{page.label}</span>
          </div>
          <div className="customizer-preview-canvas">
            {isPreviewUpdating ? (
              <div className="customizer-preview-loading">Updating preview…</div>
            ) : null}
            <div
              className={`customizer-preview-stage customizer-preview-${previewDevice}`}
            >
              <div className="customizer-preview-frame">
                <div
                  className={`customizer-preview-section${
                    selected.kind === 'header' ? ' is-selected' : ''
                  }`}
                >
                  <button
                    type="button"
                    className="customizer-preview-hitarea"
                    onClick={() => selectItem({kind: 'header'})}
                  >
                    Edit header
                  </button>
                  {rootData?.header ? (
                    <Header
                      header={rootData.header}
                      cart={Promise.resolve(previewData?.cart || null)}
                      isLoggedIn={Promise.resolve(false)}
                      publicStoreDomain={rootData.publicStoreDomain}
                      settings={theme.header}
                      preview
                    />
                  ) : null}
                </div>

                <PageTemplate
                  pageId={pageId}
                  sections={sections}
                  sectionData={sectionData}
                  selectedId={selected.kind === 'section' ? selected.id : null}
                  onSelect={(id) => selectItem({kind: 'section', id})}
                >
                  <PreviewMain
                    pageId={pageId}
                    previewData={previewData}
                    settings={mainSection?.settings || {}}
                  />
                </PageTemplate>

                <div
                  className={`customizer-preview-section${
                    selected.kind === 'footer' ? ' is-selected' : ''
                  }`}
                >
                  <button
                    type="button"
                    className="customizer-preview-hitarea"
                    onClick={() => selectItem({kind: 'footer'})}
                  >
                    Edit footer
                  </button>
                  {rootData?.header ? (
                    <Footer
                      footer={Promise.resolve(null)}
                      header={rootData.header}
                      publicStoreDomain={rootData.publicStoreDomain}
                      settings={theme.footer}
                      preview
                    />
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="customizer-settings">
          {selectedDefinition ? (
            <>
              <div className="customizer-settings-header">
                <span className="customizer-nav-icon">
                  <CustomizerIcon
                    name={
                      selected.kind === 'section'
                        ? selectedSection?.type
                        : selected.kind
                    }
                  />
                </span>
                <div>
                  <h2>{selectedDefinition.label}</h2>
                  <p>{selectedDefinition.description}</p>
                </div>
              </div>

              {groupedFields.map(({group, fields}) => (
                <section key={group} className="customizer-settings-group">
                  <h3>{group}</h3>
                  {fields.map((field) => (
                    <div
                      key={field.name}
                      className={`customizer-field customizer-field-${field.type}`}
                    >
                      <span>{field.label}</span>
                      <CustomizerField
                        field={field}
                        value={selectedSettings?.[field.name]}
                        collections={collections}
                        onChange={(value) =>
                          updateSelectedSettings(field.name, value)
                        }
                      />
                      {field.help ? <small>{field.help}</small> : null}
                    </div>
                  ))}
                </section>
              ))}
            </>
          ) : (
            <div className="customizer-empty-settings">
              <CustomizerIcon name="template" />
              <p>Select a header, section, or footer to edit its settings.</p>
            </div>
          )}
        </div>
      </div>

      <nav className="customizer-mobile-nav" aria-label="Customizer panels">
        <button
          type="button"
          className={mobilePanel === 'sections' ? 'is-active' : ''}
          onClick={() => setMobilePanel('sections')}
        >
          <CustomizerIcon name="section" />
          Sections
        </button>
        <button
          type="button"
          className={mobilePanel === 'preview' ? 'is-active' : ''}
          onClick={() => setMobilePanel('preview')}
        >
          <CustomizerIcon name="eye" />
          Preview
        </button>
        <button
          type="button"
          className={mobilePanel === 'settings' ? 'is-active' : ''}
          onClick={() => setMobilePanel('settings')}
        >
          <CustomizerIcon name="theme" />
          Settings
        </button>
      </nav>
    </div>
  );
}

/**
 * @param {{
 *   title: string;
 *   icon: string;
 *   open: boolean;
 *   onToggle: () => void;
 *   children: React.ReactNode;
 * }}
 */
function SidebarGroup({title, icon, open, onToggle, children}) {
  return (
    <section className={`customizer-nav-group${open ? ' is-open' : ''}`}>
      <button
        type="button"
        className="customizer-nav-group-toggle"
        onClick={onToggle}
        aria-expanded={open}
      >
        <span className="customizer-nav-icon">
          <CustomizerIcon name={icon} />
        </span>
        <strong>{title}</strong>
        <CustomizerIcon name="chevron" className="customizer-chevron" />
      </button>
      {open ? <div className="customizer-nav-group-body">{children}</div> : null}
    </section>
  );
}

/**
 * @param {{
 *   icon: string;
 *   label: string;
 *   hint?: string;
 *   active?: boolean;
 *   onClick: () => void;
 * }}
 */
function NavItem({icon, label, hint, active = false, onClick}) {
  return (
    <button
      type="button"
      className={`customizer-nav-item${active ? ' is-selected' : ''}`}
      onClick={onClick}
    >
      <span className="customizer-nav-icon">
        <CustomizerIcon name={icon} />
      </span>
      <span>
        <strong>{label}</strong>
        {hint ? <small>{hint}</small> : null}
      </span>
    </button>
  );
}

/**
 * @param {{
 *   field: Record<string, any>;
 *   value: any;
 *   collections: Array<{id: string, title: string, handle: string}>;
 *   onChange: (value: any) => void;
 * }}
 */
function CustomizerField({field, value, collections, onChange}) {
  if (field.type === 'textarea') {
    return (
      <textarea
        rows={4}
        value={value ?? ''}
        onChange={(event) => onChange(event.target.value)}
      />
    );
  }

  if (field.type === 'select' || field.type === 'collection') {
    const collectionOptions = collections.map((collection) => ({
      label: collection.title,
      value: collection.handle,
    }));
    const options =
      field.type === 'collection' ? collectionOptions : field.options;
    const selectedValue =
      field.type === 'collection' &&
      value &&
      !options.some((option) => option.value === value)
        ? ''
        : (value ?? '');

    return (
      <select
        value={selectedValue}
        onChange={(event) => onChange(event.target.value)}
      >
        {field.type === 'collection' ? (
          <option value="">Most recently updated collection</option>
        ) : null}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  }

  if (field.type === 'checkbox') {
    return (
      <button
        type="button"
        className={`customizer-toggle${value ? ' is-on' : ''}`}
        role="switch"
        aria-checked={Boolean(value)}
        onClick={() => onChange(!value)}
      >
        <span />
      </button>
    );
  }

  if (field.type === 'color') {
    const colorValue = value || '#000000';
    return (
      <div className="customizer-color-control">
        <input
          type="color"
          value={colorValue}
          onChange={(event) => onChange(event.target.value)}
        />
        <input
          type="text"
          value={colorValue}
          onChange={(event) => onChange(event.target.value)}
          spellCheck={false}
        />
      </div>
    );
  }

  if (isImageField(field)) {
    return (
      <div className="customizer-image-control">
        <div className="customizer-image-preview">
          {value ? (
            <img src={value} alt="" />
          ) : (
            <>
              <CustomizerIcon name="image" />
              <span>Paste an image URL</span>
            </>
          )}
        </div>
        <input
          type="text"
          value={value ?? ''}
          placeholder="https://"
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    );
  }

  if (field.type === 'number') {
    return (
      <div className="customizer-range-control">
        <input
          type="range"
          min={field.min}
          max={field.max}
          value={value ?? field.min ?? 0}
          onChange={(event) => onChange(event.target.value)}
        />
        <input
          type="number"
          min={field.min}
          max={field.max}
          value={value ?? ''}
          onChange={(event) => onChange(event.target.value)}
        />
      </div>
    );
  }

  return (
    <input
      type={field.type}
      value={value ?? ''}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

/**
 * @param {{name: string, type: string, group?: string}} field
 */
function getFieldGroup(field) {
  if (field.group) return field.group;
  if (field.type === 'color') return 'Colors';
  if (field.type === 'checkbox') return 'Visibility';
  if (isImageField(field) || /image|alt/i.test(field.name)) return 'Media';
  if (
    /padding|alignment|columns|height|width|layout|position|scale|overlay|contentWidth/i.test(
      field.name,
    )
  ) {
    return 'Layout';
  }
  return 'Content';
}

/**
 * @param {{name: string, type: string}} field
 */
function isImageField(field) {
  return (
    field.type === 'text' &&
    /^(logoImage|backgroundImage|imageUrl)$/.test(field.name)
  );
}

/** @typedef {import('./+types/admin.customizer').Route} Route */
