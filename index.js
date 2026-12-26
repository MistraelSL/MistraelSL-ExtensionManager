import { getRequestHeaders } from '../../../../script.js';
import {
    disableExtension,
    enableExtension,
    findExtension,
    installExtension,
} from '../../../extensions.js';
import { isAdmin } from '../../../user.js';

const EXTENSION_NAME = 'MistraelSL Extension Manager';
const ROOT_SELECTOR = '.extensions_info';
const STORAGE_PREFIX = 'mistraelsl-extension-manager';
const PROFILE_FORMAT = 'mistraelsl-extension-profile';
const PROFILE_VERSION = 1;
const MAX_PROFILE_BYTES = 2 * 1024 * 1024;
const MAX_PROFILE_EXTENSIONS = 500;
const APPEARANCE_STORAGE_KEY = `${STORAGE_PREFIX}:appearance`;
const WINDOW_SIZES = [0, 90, 100, 110, 125];
const APPEARANCE_DEFAULTS = Object.freeze({
    theme: 'aurora',
    customColor: '#9f86ff',
    glassOpacity: 74,
    fontScale: 100,
    windowSize: 0,
});
const APPEARANCE_THEMES = Object.freeze({
    aurora: {
        accent: '#7de5d1', tint: '#101b26', secondary: 'rgba(63, 135, 162, .13)',
        text: '#edf5fb', muted: '#a0b4c5', border: '#344956',
        positive: '#7de5d1', warning: '#ffcb84', danger: '#ff9096',
    },
    native: {
        accent: 'var(--SmartThemeQuoteColor, #9f86ff)',
        tint: 'var(--SmartThemeBlurTintColor, #171522)',
        secondary: 'rgba(92, 180, 255, 0.12)',
        text: 'var(--SmartThemeBodyColor, #f4f1ff)',
        muted: 'color-mix(in srgb, var(--SmartThemeBodyColor, #f4f1ff) 58%, transparent)',
        border: 'color-mix(in srgb, var(--SmartThemeBorderColor, #ffffff) 58%, transparent)',
        positive: '#73d9ad',
        warning: '#f2bd72',
        danger: '#ff7587',
    },
    imperial: {
        accent: '#d7b978', tint: '#211b14', secondary: 'rgba(167, 116, 63, 0.18)',
        text: '#f6ecd9', muted: '#b9aa93', border: 'rgba(215, 185, 120, 0.34)',
        positive: '#7bd3a4', warning: '#e7b965', danger: '#e47a7a',
    },
    amethyst: {
        accent: '#ad8bff', tint: '#191426', secondary: 'rgba(116, 82, 190, 0.18)',
        text: '#f5f0ff', muted: '#aea2c4', border: 'rgba(173, 139, 255, 0.32)',
        positive: '#75d6ad', warning: '#e8ba70', danger: '#ed7f91',
    },
    nord: {
        accent: '#88c0d0', tint: '#18212b', secondary: 'rgba(94, 129, 172, 0.18)',
        text: '#e5e9f0', muted: '#9aa8b9', border: '#445267',
        positive: '#8fbc8f', warning: '#ebcb8b', danger: '#bf616a',
    },
    emerald: {
        accent: '#70d6ad', tint: '#12211d', secondary: 'rgba(55, 143, 112, 0.18)',
        text: '#e9f8f2', muted: '#98b6aa', border: 'rgba(112, 214, 173, 0.3)',
        positive: '#70d6ad', warning: '#e3ba71', danger: '#e77d88',
    },
    crimson: {
        accent: '#e58a98', tint: '#251418', secondary: 'rgba(166, 75, 89, 0.18)',
        text: '#fff0f2', muted: '#bea0a6', border: 'rgba(229, 138, 152, 0.32)',
        positive: '#7dd1a5', warning: '#e5b86d', danger: '#ff7185',
    },
});
const SELF_FOLDER = decodeURIComponent(new URL('.', import.meta.url).pathname)
    .split('/')
    .filter(Boolean)
    .slice(-1)[0] || '';

const I18N = {
    en: {
        title: 'Extensions',
        library: 'Library',
        install: 'Install', repo: 'Repository URL', branchInput: 'Branch (optional)',
        installScope: 'Install for', installMine: 'Just me', installAll: 'All users',
        installRestricted: 'Only administrators can install for all users.',
        trust: 'Extensions can access Tavern data. Install only from trusted sources.',
        invalidRepo: 'Enter a direct HTTPS repository URL without parameters.',
        duplicate: 'Already installed.', working: 'Installing…',
        failed: 'Installation cancelled or failed.', done: 'Installed. Refresh the page to see changes.',
        refresh: 'Refresh page',
        tools: 'Tools',
        tiles: 'Grid',
        list: 'List',
        aurora: 'Aurora',
        clearSearch: 'Clear search',
        nativeActions: 'Update extensions',
        sort: 'Sort',
        panelSize: 'Window size', autoSize: 'Auto',
        exportTitle: 'Export extensions', exportStart: 'Start',
        exportHint: 'The JSON file includes repository links, branches and enabled states. Chats, settings and groups stay here.',
        exportCount: 'Third-party extensions · {count}',
        groups: 'My groups', createGroup: 'Create group', editGroup: 'Edit group', groupName: 'Group name',
        groupHelp: 'Drag extensions here or select their cards.',
        groupHelpTouch: 'Tap cards to add or remove them.',
        groupDone: 'Done', groupDelete: 'Delete group', groupConfirm: 'Delete this group? Extensions will stay installed.',
        groupReset: 'Dock on the right', groupMove: 'Move panel', groupRemove: 'Remove from group',
        groupExists: 'A group with this name already exists.', groupAdd: 'Add visible',
        groupMembers: 'Selected', groupToggle: 'Show or hide selection',
        groupSelect: 'Select for group', groupUnavailable: 'Unavailable',
        groupStorage: 'Browser storage is unavailable. Changes are temporary.',
        clearVisible: 'Deselect visible',
        details: 'Actions',
        resetFilters: 'Reset filters',
        results: '{count} results',
        installed: 'installed',
        active: 'active',
        updates: 'updates',
        search: 'Name or author…',
        all: 'All',
        enabled: 'Enabled',
        disabled: 'Disabled',
        updateAvailable: 'Updates',
        builtIn: 'Built-in extensions',
        builtInHint: 'Included with SillyTavern and updated with the app',
        thirdParty: 'Installed extensions',
        thirdPartyHint: 'Extensions installed from external repositories',
        collapse: 'Collapse section',
        expand: 'Expand section',
        selected: '{count} selected',
        selectionSummary: 'Bulk selection · {count} selected',
        selectForBulk: 'Select for a bulk action',
        selectMode: 'Select',
        selectVisible: 'Select visible',
        cancelSelection: 'Cancel',
        enableSelected: 'Enable',
        disableSelected: 'Disable',
        deleteSelected: 'Delete',
        togglePartial: 'States updated: {success}; failed: {failed}.',
        toggleFailed: 'Could not change the selected extension states.',
        enabledStatus: 'Enabled',
        disabledStatus: 'Disabled',
        missingStatus: 'Unavailable',
        updateStatus: 'Update',
        selfProtected: 'The manager cannot delete itself while it is running',
        noResults: 'No extensions match these filters.',
        deleteTitle: 'Delete selected extensions?',
        deleteMessage: 'You are about to permanently delete {count} extensions:\n\n{names}\n\nThis cannot be undone. Extension-specific cleanup is not run during bulk deletion, so saved extension data may remain.',
        deleting: 'Deleting {current} of {total}…',
        deleteComplete: '{count} extensions deleted. SillyTavern will reload.',
        deletePartial: 'Deleted {success}; failed to delete {failed}.',
        deleteFailed: 'Could not delete the selected extensions.',
        exportProfile: 'Export',
        importProfile: 'Import',
        profileActions: 'Extension backup',
        profileExporting: 'Exporting {current}/{total}',
        profileExported: 'Backup saved: {count} extensions.',
        profileExportPartial: 'Backup saved, but {count} extensions have no restorable repository URL.',
        profileImportTitle: 'Restore extensions',
        profileImportHint: 'Review the repositories, branches, and installation scopes. Restore installs the current state of each branch, not a historical snapshot. The backup contains no extension settings, API keys, or local paths.',
        profileReady: 'Ready to install',
        profileInstalled: 'Already installed',
        profileUnavailable: 'No repository URL',
        profileSelf: 'Current manager',
        profileSelected: 'Selected: {count}',
        profileInstall: 'Restore selected',
        profileCancel: 'Cancel',
        profileImporting: 'Restoring {current}/{total}',
        profileImported: 'Restore complete: installed {installed}, states updated {configured}.',
        profileImportPartial: 'Restore finished with errors: {failed}.',
        profileInvalid: 'This is not a valid MistraelSL extension backup.',
        profileInvalidRepository: 'The backup contains an invalid repository URL. Only HTTPS links are allowed.',
        profileBranch: 'Branch: {branch}',
        profileDefaultBranch: 'default',
        profileGlobal: 'Global installation',
        profileLocal: 'Local installation',
        profileTooLarge: 'The backup file is too large.',
        profileNothingSelected: 'Select at least one extension to restore.',
        profileReadFailed: 'Could not read the extension backup.',
        profileExportFailed: 'Could not create or save the extension backup.',
        appearanceOpen: 'Appearance',
        appearanceTitle: 'Appearance',
        appearanceHint: 'These settings affect only this manager.',
        appearanceClose: 'Close appearance settings',
        appearanceColors: 'Color scheme',
        appearanceColorsHint: 'SillyTavern uses the app’s colors and font. Other palettes use the manager’s own styles.',
        appearanceNative: 'SillyTavern',
        appearanceImperial: 'Imperial',
        appearanceAmethyst: 'Amethyst',
        appearanceNord: 'Nord',
        appearanceEmerald: 'Emerald',
        appearanceCrimson: 'Crimson',
        appearanceCustom: 'Custom',
        appearanceCustomColor: 'Custom accent color',
        appearanceGlass: 'Glass visibility',
        appearanceGlassHint: 'Higher values make the panel less transparent.',
        appearanceFont: 'Text size',
        appearanceFontHint: 'Text size inside the manager only.',
        appearanceReset: 'Reset appearance',
        modules: 'Extras API modules',
    },
    ru: {
        title: 'Расширения',
        library: 'Библиотека',
        install: 'Установить', repo: 'Ссылка на репозиторий', branchInput: 'Ветка (необязательно)',
        installScope: 'Кому установить', installMine: 'Только мне', installAll: 'Всем пользователям',
        installRestricted: 'Для установки всем нужны права администратора.',
        trust: 'Расширение получит доступ к данным Таверны. Устанавливай только из доверенных источников.',
        invalidRepo: 'Нужна прямая HTTPS-ссылка на репозиторий без параметров.',
        duplicate: 'Это расширение уже установлено.', working: 'Устанавливаю…',
        failed: 'Установка отменена или не удалась.', done: 'Установлено. Обнови страницу, чтобы увидеть изменения.',
        refresh: 'Обновить страницу',
        tools: 'Инструменты',
        tiles: 'Плитки',
        list: 'Список',
        aurora: 'Сияние',
        clearSearch: 'Очистить поиск',
        nativeActions: 'Обновить расширения',
        sort: 'Сортировка',
        panelSize: 'Размер окна', autoSize: 'Авто',
        exportTitle: 'Экспорт расширений', exportStart: 'Начать',
        exportHint: 'В JSON войдут ссылки на репозитории, ветки и состояние расширений. Чаты, настройки и группы останутся в Таверне.',
        exportCount: 'Сторонние расширения · {count}',
        groups: 'Мои группы', createGroup: 'Создать группу', editGroup: 'Изменить группу', groupName: 'Название группы',
        groupHelp: 'Перетаскивай сюда расширения или отмечай карточки.',
        groupHelpTouch: 'Нажимай на карточки, чтобы добавить или убрать их.',
        groupDone: 'Готово', groupDelete: 'Удалить группу', groupConfirm: 'Удалить группу? Расширения останутся на месте.',
        groupReset: 'Вернуть вправо', groupMove: 'Переместить панель', groupRemove: 'Убрать из группы',
        groupExists: 'Группа с таким названием уже есть.', groupAdd: 'Добавить видимые',
        groupMembers: 'Выбрано', groupToggle: 'Показать или скрыть выбранные',
        groupSelect: 'Выбрать для группы', groupUnavailable: 'Недоступно',
        groupStorage: 'Хранилище браузера недоступно. Изменения временные.',
        clearVisible: 'Снять выбор',
        details: 'Действия',
        resetFilters: 'Сбросить фильтры',
        results: 'Найдено · {count}',
        installed: 'установлено',
        active: 'включено',
        updates: 'обновлений',
        search: 'Имя или автор…',
        all: 'Все',
        enabled: 'Включённые',
        disabled: 'Выключенные',
        updateAvailable: 'Обновления',
        builtIn: 'Встроенные',
        builtInHint: 'Входят в SillyTavern и обновляются вместе с ним',
        thirdParty: 'Установленные',
        thirdPartyHint: 'Расширения, установленные из внешних репозиториев',
        collapse: 'Свернуть раздел',
        expand: 'Развернуть раздел',
        selected: 'Выбрано: {count}',
        selectionSummary: 'Выбрано · {count}',
        selectForBulk: 'Выбрать для массового действия',
        selectMode: 'Выбрать',
        selectVisible: 'Выбрать видимые',
        cancelSelection: 'Отмена',
        enableSelected: 'Включить',
        disableSelected: 'Выключить',
        deleteSelected: 'Удалить',
        togglePartial: 'Состояний изменено: {success}; ошибок: {failed}.',
        toggleFailed: 'Не удалось изменить состояние выбранных расширений.',
        enabledStatus: 'Включено',
        disabledStatus: 'Выключено',
        missingStatus: 'Недоступно',
        updateStatus: 'Обновление',
        selfProtected: 'Менеджер не может удалить сам себя во время работы',
        noResults: 'По этим фильтрам расширений не найдено.',
        deleteTitle: 'Удалить выбранные расширения?',
        deleteMessage: 'Будут безвозвратно удалены расширения ({count}):\n\n{names}\n\nЭто действие нельзя отменить. При массовом удалении индивидуальная очистка данных расширений не запускается, поэтому сохранённые настройки могут остаться.',
        deleting: 'Удаление: {current} из {total}…',
        deleteComplete: 'Удалено расширений: {count}. SillyTavern будет перезагружен.',
        deletePartial: 'Удалено: {success}; не удалось удалить: {failed}.',
        deleteFailed: 'Не удалось удалить выбранные расширения.',
        exportProfile: 'Экспорт',
        importProfile: 'Импорт',
        profileActions: 'Резервная копия расширений',
        profileExporting: 'Экспорт: {current} из {total}',
        profileExported: 'Профиль сохранён. Расширений: {count}.',
        profileExportPartial: 'Профиль сохранён, но у расширений без ссылки на репозиторий ({count}) автоматическое восстановление недоступно.',
        profileImportTitle: 'Восстановление расширений',
        profileImportHint: 'Проверьте репозитории, ветки и область установки. Восстанавливается текущее состояние ветки, а не прошлый снимок. В профиле нет настроек расширений, API-ключей и локальных путей.',
        profileReady: 'Готово к установке',
        profileInstalled: 'Уже установлено',
        profileUnavailable: 'Нет ссылки на репозиторий',
        profileSelf: 'Текущий менеджер',
        profileSelected: 'Выбрано: {count}',
        profileInstall: 'Восстановить выбранные',
        profileCancel: 'Отмена',
        profileImporting: 'Восстановление: {current} из {total}',
        profileImported: 'Восстановление завершено: установлено {installed}, состояний обновлено {configured}.',
        profileImportPartial: 'Восстановление завершено с ошибками: {failed}.',
        profileInvalid: 'Это не профиль расширений MistraelSL или файл повреждён.',
        profileInvalidRepository: 'В профиле есть неверный адрес репозитория. Разрешены только HTTPS-ссылки.',
        profileBranch: 'Ветка: {branch}',
        profileDefaultBranch: 'по умолчанию',
        profileGlobal: 'Глобальная установка',
        profileLocal: 'Локальная установка',
        profileTooLarge: 'Файл резервной копии слишком большой.',
        profileNothingSelected: 'Выберите хотя бы одно расширение.',
        profileReadFailed: 'Не удалось прочитать резервную копию расширений.',
        profileExportFailed: 'Не удалось создать или сохранить резервную копию расширений.',
        appearanceOpen: 'Оформление',
        appearanceTitle: 'Внешний вид',
        appearanceHint: 'Эти настройки меняют только окно менеджера.',
        appearanceClose: 'Закрыть настройки внешнего вида',
        appearanceColors: 'Цветовая схема',
        appearanceColorsHint: 'SillyTavern берёт цвета и шрифт из темы Таверны. Остальные палитры используют оформление менеджера.',
        appearanceNative: 'SillyTavern',
        appearanceImperial: 'Имперская',
        appearanceAmethyst: 'Аметист',
        appearanceNord: 'Нордическая',
        appearanceEmerald: 'Изумруд',
        appearanceCrimson: 'Багровая',
        appearanceCustom: 'Свой цвет',
        appearanceCustomColor: 'Свой цвет акцента',
        appearanceGlass: 'Видимость стекла',
        appearanceGlassHint: 'Чем выше значение, тем плотнее и заметнее панель.',
        appearanceFont: 'Размер текста',
        appearanceFontHint: 'Меняет размер текста только в менеджере.',
        appearanceReset: 'Сбросить оформление',
        modules: 'Модули Extras API',
    },
};

function getLanguage() {
    const context = globalThis.SillyTavern?.getContext?.();
    const candidates = [
        context?.getCurrentLocale?.(),
        context?.locale,
        context?.language,
        document.documentElement.lang,
        navigator.language,
    ];
    const selectedLanguage = candidates.find(value => String(value || '').trim());

    return String(selectedLanguage || '').toLowerCase().startsWith('ru') ? 'ru' : 'en';
}

let locale;
function t(key, values = {}) {
    let text = I18N[locale ??= getLanguage()]?.[key] ?? I18N.en[key] ?? key;
    for (const [name, value] of Object.entries(values)) {
        text = text.replaceAll(`{${name}}`, String(value));
    }
    return text;
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

function createIconButton(icon, label, className = '') {
    const button = createElement('button', `sem-button ${className}`.trim());
    button.type = 'button';
    button.title = label;
    button.setAttribute('aria-label', label);
    const iconElement = createElement('i', `fa-solid ${icon}`);
    iconElement.setAttribute('aria-hidden', 'true');
    const labelElement = createElement('span', '', label);
    button.append(iconElement, labelElement);
    return button;
}

function normalizeExtensionName(name) {
    return String(name || '').replace(/^third-party(?:\/|$)/i, '').replace(/^\/+/, '').replace(/\/+$/, '');
}

function getDisplayName(block) {
    return block.querySelector('.extension_name')?.textContent?.trim()
        || normalizeExtensionName(block.dataset.name)
        || 'Extension';
}

function getNativeToggle(block) {
    return block.querySelector('.extension_toggle input[type="checkbox"]');
}

function normalizeSearch(value) {
    return value.toLowerCase().replace(/ё/g, 'е').replace(/[-_./\s]+/g, ' ').trim();
}

function canDelete(block) {
    const action = block.querySelector('.btn_delete');
    const id = normalizeExtensionName(block.dataset.name);
    return Boolean(id && id !== '.' && id !== '..' && !/[\\/]/.test(id) &&
        id.toLowerCase() !== SELF_FOLDER.toLowerCase() && action && !action.disabled && !action.hidden &&
        !action.classList.contains('displayNone') && action.getAttribute('aria-disabled') !== 'true');
}

function isEnabled(block) {
    const toggle = getNativeToggle(block);
    return Boolean(toggle?.checked);
}

function findDirectChild(root, descendant) {
    let current = descendant;
    while (current?.parentElement && current.parentElement !== root) {
        current = current.parentElement;
    }
    return current?.parentElement === root ? current : null;
}

const sessionSettings = new Map();
function readSetting(key) {
    if (sessionSettings.has(key)) return sessionSettings.get(key);
    try { return localStorage.getItem(key); } catch { return null; }
}

function writeSetting(key, value) {
    try { localStorage.setItem(key, value); sessionSettings.delete(key); }
    catch { sessionSettings.set(key, value); }
}

function getStorageBoolean(key, fallback) {
    const value = readSetting(`${STORAGE_PREFIX}:${key}`);
    return value === null ? fallback : value === 'true';
}

function setStorageBoolean(key, value) {
    writeSetting(`${STORAGE_PREFIX}:${key}`, String(Boolean(value)));
}

function clampNumber(value, minimum, maximum, fallback) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(maximum, Math.max(minimum, number)) : fallback;
}

function normalizeHexColor(value, fallback = APPEARANCE_DEFAULTS.customColor) {
    const color = String(value || '').trim();
    return /^#[0-9a-f]{6}$/i.test(color) ? color.toLowerCase() : fallback;
}

function getAppearanceSettings() {
    let stored = {};
    try {
        stored = JSON.parse(readSetting(APPEARANCE_STORAGE_KEY) || '{}') ?? {};
    } catch {
        stored = {};
    }

    const validThemes = [...Object.keys(APPEARANCE_THEMES), 'custom'];
    return {
        theme: validThemes.includes(stored.theme) ? stored.theme : APPEARANCE_DEFAULTS.theme,
        customColor: normalizeHexColor(stored.customColor),
        glassOpacity: clampNumber(stored.glassOpacity, 50, 96, APPEARANCE_DEFAULTS.glassOpacity),
        fontScale: clampNumber(stored.fontScale, 85, 125, APPEARANCE_DEFAULTS.fontScale),
        windowSize: WINDOW_SIZES.includes(stored.windowSize) ? stored.windowSize : APPEARANCE_DEFAULTS.windowSize,
    };
}

function saveAppearanceSettings(settings) {
    writeSetting(APPEARANCE_STORAGE_KEY, JSON.stringify(settings));
}

function applyAppearance(target, settings) {
    if (!(target instanceof HTMLElement)) return;

    const selectedTheme = settings.theme === 'custom'
        ? {
            accent: settings.customColor,
            tint: `color-mix(in srgb, ${settings.customColor} 17%, #171522)`,
            secondary: `color-mix(in srgb, ${settings.customColor} 24%, transparent)`,
            text: '#f4f1ff',
            muted: '#aaa4b8',
            border: `color-mix(in srgb, ${settings.customColor} 34%, rgba(255, 255, 255, 0.16))`,
            positive: '#73d9ad',
            warning: '#f2bd72',
            danger: '#ff7587',
        }
        : APPEARANCE_THEMES[settings.theme] || APPEARANCE_THEMES.native;
    const fontAdjustment = 16 * ((settings.fontScale - 100) / 100);

    target.style.setProperty('--sem-accent', selectedTheme.accent);
    target.style.setProperty('--sem-tint', selectedTheme.tint);
    target.style.setProperty('--sem-secondary', selectedTheme.secondary);
    target.style.setProperty('--sem-text', selectedTheme.text);
    target.style.setProperty('--sem-muted', selectedTheme.muted);
    target.style.setProperty('--sem-border', selectedTheme.border);
    target.style.setProperty('--sem-positive', selectedTheme.positive);
    target.style.setProperty('--sem-warning', selectedTheme.warning);
    target.style.setProperty('--sem-danger', selectedTheme.danger);
    target.style.setProperty('--sem-glass-opacity', `${settings.glassOpacity}%`);
    target.style.setProperty('--sem-glass-strong-opacity', `${Math.min(100, settings.glassOpacity + 15)}%`);
    target.style.setProperty('--sem-font-scale', String(settings.fontScale / 100));
    target.style.setProperty('--sem-font-adjust', `${fontAdjustment.toFixed(2)}px`);
    target.toggleAttribute('data-sem-sized', settings.windowSize !== 0);
    target.style.setProperty('--sem-scale', String((settings.windowSize || 100) / 100));
    target.dataset.semTheme = settings.theme;
    if (settings.theme === 'native') {
        delete target.dataset.semIndependent;
    } else {
        target.dataset.semIndependent = 'true';
    }
}

function dismissOnBackdrop(panel) {
    const outside = event => {
        if (event.target !== panel) return false;
        const box = panel.getBoundingClientRect();
        return event.clientX < box.left || event.clientX > box.right ||
            event.clientY < box.top || event.clientY > box.bottom;
    };
    let pressedOutside = false;
    panel.addEventListener('pointerdown', event => { pressedOutside = outside(event); });
    panel.addEventListener('click', event => {
        if (pressedOutside && outside(event)) panel.close();
        pressedOutside = false;
    });
}

function makeAppearancePanel(target, settingsButton) {
    const settings = getAppearanceSettings();
    applyAppearance(target, settings);
    let appearanceFrame = 0;
    const scheduleApplyAppearance = () => {
        if (appearanceFrame) return;
        appearanceFrame = requestAnimationFrame(() => {
            appearanceFrame = 0;
            applyAppearance(target, settings);
        });
    };

    const panel = createElement('dialog', 'sem-appearance-panel');
    panel.setAttribute('aria-label', t('appearanceTitle'));

    const header = createElement('header', 'sem-appearance-header');
    const headerCopy = createElement('div', 'sem-appearance-copy');
    headerCopy.append(
        createElement('strong', '', t('appearanceTitle')),
        createElement('small', '', t('appearanceHint')),
    );
    const closeButton = createIconButton('fa-xmark', t('appearanceClose'), 'sem-appearance-close');
    closeButton.querySelector('span')?.remove();
    header.append(headerCopy, closeButton);

    const colorGroup = createElement('div', 'sem-appearance-group');
    const colorGroupCopy = createElement('span', 'sem-appearance-group-copy');
    colorGroupCopy.append(
        createElement('span', 'sem-appearance-label', t('appearanceColors')),
        createElement('small', '', t('appearanceColorsHint')),
    );
    colorGroup.appendChild(colorGroupCopy);
    const themeGrid = createElement('div', 'sem-theme-grid');
    themeGrid.setAttribute('role', 'radiogroup');
    themeGrid.setAttribute('aria-label', t('appearanceColors'));
    const themeLabels = {
        native: 'appearanceNative',
        imperial: 'appearanceImperial',
        amethyst: 'appearanceAmethyst',
        nord: 'appearanceNord',
        emerald: 'appearanceEmerald',
        crimson: 'appearanceCrimson',
        aurora: 'aurora',
        custom: 'appearanceCustom',
    };

    const refreshThemeSelection = () => {
        themeGrid.querySelectorAll('[data-sem-theme]').forEach(button => {
            const active = button.dataset.semTheme === settings.theme;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-checked', String(active));
            button.tabIndex = active ? 0 : -1;
        });
    };

    Object.keys(themeLabels).forEach(themeId => {
        const theme = themeId === 'custom'
            ? {
                accent: settings.customColor,
                tint: `color-mix(in srgb, ${settings.customColor} 17%, #171522)`,
                text: '#f4f1ff',
            }
            : APPEARANCE_THEMES[themeId];
        const swatch = createElement('button', 'sem-theme-swatch');
        swatch.type = 'button';
        swatch.dataset.semTheme = themeId;
        swatch.setAttribute('role', 'radio');
        swatch.style.setProperty('--sem-swatch-accent', theme.accent);
        swatch.style.setProperty('--sem-swatch-tint', theme.tint);
        swatch.style.setProperty('--sem-swatch-text', theme.text);
        const preview = createElement('span', 'sem-theme-preview');
        preview.append(
            createElement('span', 'sem-theme-line is-accent'),
            createElement('span', 'sem-theme-line'),
            createElement('span', 'sem-theme-line is-short'),
        );
        swatch.append(
            preview,
            createElement('span', 'sem-theme-name', t(themeLabels[themeId])),
            createElement('i', 'fa-solid fa-circle-check sem-theme-check'),
        );
        swatch.addEventListener('click', () => {
            settings.theme = themeId;
            saveAppearanceSettings(settings);
            applyAppearance(target, settings);
            refreshThemeSelection();
        });
        swatch.addEventListener('keydown', event => {
            const themeButtons = [...themeGrid.querySelectorAll('[data-sem-theme]')];
            const currentIndex = themeButtons.indexOf(swatch);
            let nextIndex;
            if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
                nextIndex = (currentIndex + 1) % themeButtons.length;
            } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
                nextIndex = (currentIndex - 1 + themeButtons.length) % themeButtons.length;
            } else if (event.key === 'Home') {
                nextIndex = 0;
            } else if (event.key === 'End') {
                nextIndex = themeButtons.length - 1;
            } else {
                return;
            }

            event.preventDefault();
            const nextButton = themeButtons[nextIndex];
            nextButton.click();
            nextButton.focus();
        });
        themeGrid.appendChild(swatch);
    });
    colorGroup.appendChild(themeGrid);

    const customRow = createElement('label', 'sem-appearance-control sem-color-control');
    const customCopy = createElement('span', 'sem-appearance-control-copy');
    customCopy.append(createElement('strong', '', t('appearanceCustomColor')));
    const customColor = createElement('input', 'sem-color-input');
    customColor.type = 'color';
    customColor.value = settings.customColor;
    customColor.setAttribute('aria-label', t('appearanceCustomColor'));
    customColor.addEventListener('input', () => {
        settings.customColor = normalizeHexColor(customColor.value);
        settings.theme = 'custom';
        const customSwatch = themeGrid.querySelector('[data-sem-theme="custom"]');
        customSwatch?.style.setProperty('--sem-swatch-accent', settings.customColor);
        customSwatch?.style.setProperty('--sem-swatch-tint', `color-mix(in srgb, ${settings.customColor} 17%, #171522)`);
        scheduleApplyAppearance();
        refreshThemeSelection();
    });
    customColor.addEventListener('change', () => saveAppearanceSettings(settings));
    customRow.append(customCopy, customColor);

    const makeRangeControl = ({ label, hint, minimum, maximum, value, suffix, onInput }) => {
        const row = createElement('label', 'sem-appearance-control');
        const copy = createElement('span', 'sem-appearance-control-copy');
        copy.append(createElement('strong', '', label), createElement('small', '', hint));
        const inputWrap = createElement('span', 'sem-range-wrap');
        const input = createElement('input', 'sem-range');
        input.type = 'range';
        input.setAttribute('aria-label', label);
        input.min = String(minimum);
        input.max = String(maximum);
        input.value = String(value);
        const output = createElement('output', 'sem-range-output', `${value}${suffix}`);
        const preview = () => {
            output.textContent = input.value + suffix;
            onInput(Number(input.value));
        };
        input.addEventListener('input', preview);
        input.addEventListener('change', () => {
            preview();
            saveAppearanceSettings(settings);
        });
        inputWrap.append(input, output);
        row.append(copy, inputWrap);
        return row;
    };

    const glassControl = makeRangeControl({
        label: t('appearanceGlass'),
        hint: t('appearanceGlassHint'),
        minimum: 50,
        maximum: 96,
        value: settings.glassOpacity,
        suffix: '%',
        onInput: value => {
            settings.glassOpacity = value;
            scheduleApplyAppearance();
        },
    });
    const fontControl = makeRangeControl({
        label: t('appearanceFont'),
        hint: t('appearanceFontHint'),
        minimum: 85,
        maximum: 125,
        value: settings.fontScale,
        suffix: '%',
        onInput: value => {
            settings.fontScale = value;
            scheduleApplyAppearance();
        },
    });

    const sizeControl = createElement('div', 'sem-size-control');
    sizeControl.setAttribute('role', 'group');
    sizeControl.setAttribute('aria-label', t('panelSize'));
    sizeControl.append(createElement('strong', '', t('panelSize')));
    const sizes = createElement('div', 'sem-sizes');
    function syncSize() {
        for (const button of sizes.children) {
            button.setAttribute('aria-pressed', String(Number(button.dataset.size) === settings.windowSize));
        }
    }
    for (const size of WINDOW_SIZES) {
        const button = createElement('button', 'sem-button', size ? size + '%' : t('autoSize'));
        button.type = 'button';
        button.dataset.size = size;
        button.onclick = () => {
            if (settings.windowSize === size) return;
            settings.windowSize = size;
            saveAppearanceSettings(settings);
            applyAppearance(target, settings);
            syncSize();
        };
        sizes.append(button);
    }
    sizeControl.append(sizes);
    syncSize();
    const footer = createElement('footer', 'sem-appearance-footer');
    const resetButton = createIconButton('fa-arrow-rotate-left', t('appearanceReset'), 'sem-appearance-reset');
    resetButton.addEventListener('click', () => {
        Object.assign(settings, APPEARANCE_DEFAULTS);
        saveAppearanceSettings(settings);
        applyAppearance(target, settings);
        customColor.value = settings.customColor;
        const customSwatch = themeGrid.querySelector('[data-sem-theme="custom"]');
        customSwatch?.style.setProperty('--sem-swatch-accent', settings.customColor);
        customSwatch?.style.setProperty('--sem-swatch-tint', `color-mix(in srgb, ${settings.customColor} 17%, #171522)`);
        syncSize();
        for (const [control, value] of [[glassControl, settings.glassOpacity], [fontControl, settings.fontScale]]) {
            control.querySelector('input').value = String(value);
            control.querySelector('output').textContent = value + '%';
        }
        refreshThemeSelection();
    });
    footer.appendChild(resetButton);

    const body = createElement('div', 'sem-appearance-body');
    // A fixed-size sample stays visible when the mobile panel covers the library.
    const sample = createElement('span', 'sem-appearance-sample');
    sample.setAttribute('aria-hidden', 'true');
    sample.append(createElement('span', '', 'Аа'));
    glassControl.prepend(sample);
    glassControl.classList.add('sem-glass-control');
    fontControl.classList.add('sem-font-control');
    body.append(sizeControl, colorGroup, customRow, glassControl, fontControl);
    panel.append(header, body, footer);
    settingsButton.setAttribute('aria-haspopup', 'dialog');
    settingsButton.setAttribute('aria-expanded', 'false');
    closeButton.autofocus = true;
    function alignPanel() {
        // Scale the inert preview as a whole so the library keeps its columns and scroll position.
        // Reserve room for the largest preset once, keeping the controls still while switching sizes.
        const gap = 12;
        const width = window.innerWidth;
        const maxWidth = Math.min(1440 * Math.max(...WINDOW_SIZES) / 100, width - 2 * gap);
        const available = width - panel.offsetWidth - 3 * gap;
        const scale = Math.min(1, Math.max(0, available) / maxWidth);
        const shift = Math.min(0, width / 2 - panel.offsetWidth - 2 * gap - maxWidth * scale / 2);
        target.style.setProperty('--sem-preview-shift', shift + 'px');
        target.style.setProperty('--sem-preview-scale', String(scale));
        panel.style.setProperty('--sem-panel-left', (width + maxWidth * scale) / 2 + shift + gap + 'px');
    }
    settingsButton.addEventListener('click', () => {
        if (panel.open) return;
        panel.showModal();
        body.scrollTop = 0;
        alignPanel();
        window.addEventListener('resize', alignPanel);
        settingsButton.classList.add('is-active');
        settingsButton.setAttribute('aria-expanded', 'true');
    });
    closeButton.onclick = () => panel.close();
    panel.addEventListener('close', () => {
        window.removeEventListener('resize', alignPanel);
        settingsButton.classList.remove('is-active');
        settingsButton.setAttribute('aria-expanded', 'false');
    });
    target.addEventListener('close', () => { if (panel.open) panel.close(); });
    dismissOnBackdrop(panel);
    refreshThemeSelection();
    return panel;
}

function decorateNativeToolbar(toolbar) {
    if (!toolbar) return;
    toolbar.classList.add('sem-native-toolbar');

    const controls = [...toolbar.children].filter(element => element.matches('button, .menu_button'));
    const icons = ['fa-arrows-rotate', 'fa-bolt', 'fa-arrow-down-wide-short'];
    controls.forEach((control, index) => {
        control.classList.add('sem-native-action');
        if (!control.querySelector('i')) {
            const icon = createElement('i', `fa-solid ${icons[index] || 'fa-sliders'}`);
            icon.setAttribute('aria-hidden', 'true');
            control.prepend(icon);
        }
    });
}

function setText(node, value) {
    const next = String(value);
    if (node.textContent !== next) node.textContent = next;
}

function refreshBlockState(block) {
    if (!block) return;
    const toggle = getNativeToggle(block);
    const status = block.querySelector(':scope > .sem-status');
    if (!status) return;
    const state = !toggle || toggle.disabled ? 'missing' : toggle.checked ? 'enabled' : 'disabled';
    status.className = 'sem-status is-' + state;
    setText(status, t(state + 'Status'));
}

// Paths are local artwork. Unknown extensions retain Tavern's original icon.
const GLYPHS = [
    [/folder|папк/i, '#85e4cd', 'M2 7V5a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7Zm0 2h20'],
    [/dock|кнопк|button/i, '#98beff', 'M3 4h7v7H3zM14 4h7v7h-7zM3 15h18v5H3z'],
    [/gallery|image|photo|изображ|галере/i, '#d4a9ff', 'M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2ZM3 17l5-5 4 4 4-6 5 7M10 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0'],
    [/persona|avatar|портрет/i, '#f4b994', 'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0'],
    [/bookmark|заклад/i, '#afcfff', 'M5 4q0-1 1-1h12q1 0 1 1v17l-7-5-7 5z'],
    [/chat|messag|ответ|диалог/i, '#f5a6bf', 'M8 18l-5 3 1-6Q-1 3 12 3q10 0 10 8 0 9-14 7Zm0-7h.15M12 11h.15M16 11h.15'],
    [/manager|settings|настрой/i, '#93d4f4', 'M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M7 4h4v4H7zM13 10h4v4h-4zM7 16h4v4H7z'],
    [/map|atlas|карт/i, '#9ed3fc', 'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6zm6-3v15m6-12v15'],
    [/book|journal|stor(y|ies)|словар|летопис|истори|книг/i, '#ecd194', 'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14'],
    [/voice|tts|audio|реч|голос|звук|echo/i, '#f5a6bf', 'M3 10v4m4-8v12m5-15v18m5-15v12m4-8v4'],
    [/note|замет|prompt/i, '#b8d7a4', 'M4 3h16v13l-5 5H4zM15 21v-5h5M8 8h8m-8 4h4'],
    [/moon|ноч|атмосфер/i, '#c6b6ff', 'M20 15a9 9 0 1 1-11-12 9 9 0 0 0 11 12zM18 3v6m-3-3h6'],
];

function mountainScene() {
    const tree = 'M0 0l-3 11 2-1-5 9 4-1-6 11 7-2v6h2v-6l7 2-6-11 4 1-5-9 2 1z';
    const forest = Array.from({ length: 34 }, (_, i) => {
        const height = 0.26 + ((i * 13) % 17) / 18 + Math.abs(i - 18) / 19;
        return `<path transform="translate(${i * 7} ${252 - height * 26 + Math.sin(i / 4) * 9}) scale(${height})" d="${tree}"/>`;
    });
    return `<svg viewBox="0 0 230 265" preserveAspectRatio="none" aria-hidden="true">
        <g fill="#e1fff9"><path d="M147 57a22 22 0 1 0 24 31 25 25 0 0 1-24-31"/>
        <path d="M55 60l1.5 6L62 68l-5.5 1.5L55 76l-1.5-6.5L48 68l5.5-2zM186 31l1 5 5 1-5 1-1 5-1-5-5-1 5-1z"/>
        <path d="M24 99h2m56-68h2m40 14h1m68 68h1M45 25h1m47 70h1m70-78h1M212 63h1m-147 47h2m46 4h1" stroke="#fff" stroke-width="1.5"/></g>
        <path fill="#548492" d="M0 155l49-27 19 10 20-6 31 15 23-10 9 5 42-31 37 18v136H0Z"/>
        <path fill="#34586e" d="M0 118l38 40 14-7 40 31 26-11 25-16 12 6 35-27 40 34v97H0Z"/>
        <path fill="#213e53" d="M0 165l29 12 10-2 58 26 45-16 34-4 54-34v118H0Z"/>
        <path fill="#152d3e" d="M0 182l35 18 42 4 49 18 104-45v88H0Z"/>
        <g fill="#0b1b29">${forest.join('')}<path d="M0 243q30 10 68-1t80 0 82-6v29H0Z"/></g></svg>`;
}

function decorateBlock(block, allowSelection) {
    block.classList.add('sem-card');
    block.appendChild(createElement('span', 'sem-status'));
    const name = getDisplayName(block);
    const toggle = getNativeToggle(block);
    if (toggle && !toggle.hasAttribute('aria-label')) toggle.setAttribute('aria-label', name);
    const icon = block.querySelector('.extension_icon');
    if (icon) {
        icon.title ||= icon.querySelector('i')?.title || '';
        const match = GLYPHS.find(([pattern]) => pattern.test(name));
        if (match) {
            const [, color, path] = match;
            icon.style.setProperty('--sem-icon', color);
            const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            svg.setAttribute('viewBox', '0 0 24 24');
            svg.setAttribute('aria-hidden', 'true');
            const line = document.createElementNS(svg.namespaceURI, 'path');
            line.setAttribute('d', path);
            svg.append(line);
            icon.append(svg);
        }
    }
    refreshBlockState(block);

    if (!allowSelection || block.querySelector(':scope > .sem-select-wrap')) return;

    const actions = block.querySelector('.extension_actions');
    if (actions) {
        const more = createIconButton('fa-ellipsis', t('details'), 'sem-details');
        more.querySelector('span').remove();
        more.setAttribute('aria-expanded', 'false');
        more.setAttribute('aria-label', t('details') + ' · ' + getDisplayName(block));
        for (const action of actions.querySelectorAll('button[title]')) {
            if (!action.getAttribute('aria-label')) action.setAttribute('aria-label', action.title);
        }
        block.append(more);
    }

    const wrapper = createElement('label', 'sem-select-wrap');
    wrapper.title = t('selectForBulk');
    const checkbox = createElement('input', 'sem-select');
    checkbox.type = 'checkbox';
    checkbox.setAttribute('aria-label', `${t('selectForBulk')}: ${getDisplayName(block)}`);

    const folderName = normalizeExtensionName(block.dataset.name);
    if (folderName.localeCompare(SELF_FOLDER, undefined, { sensitivity: 'accent' }) === 0) {
        checkbox.disabled = true;
        wrapper.classList.add('is-protected');
        wrapper.title = t('selfProtected');
    }

    const visual = createElement('span', 'sem-select-visual');
    wrapper.append(checkbox, visual);
    block.prepend(wrapper);
}

function makeSection(container, key, title) {
    const section = createElement('section', 'sem-section sem-section-' + key);
    section.setAttribute('aria-label', title);
    const toggle = createElement('button', 'sem-section-toggle');
    toggle.type = 'button';
    const icon = key === 'builtin' ? 'fa-cubes-stacked' : 'fa-puzzle-piece';
    const count = createElement('span', 'sem-section-count');
    const arrow = createElement('i', 'fa-solid fa-chevron-down sem-section-chevron');
    const glyph = createElement('i', 'fa-solid sem-section-icon ' + icon);
    glyph.setAttribute('aria-hidden', 'true');
    arrow.setAttribute('aria-hidden', 'true');
    toggle.append(glyph, createElement('span', 'sem-section-title', title), count, arrow);
    container.classList.add('sem-section-native-container');
    section.append(toggle, container);

    const setting = 'section:' + key;
    let preferred = getStorageBoolean(setting, key === 'external');
    let temporary = false;
    function expand(open) {
        if (container.hidden !== !open) container.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
        toggle.title = t(open ? 'collapse' : 'expand');
    }
    toggle.onclick = () => {
        const open = container.hidden;
        if (!temporary) {
            preferred = open;
            setStorageBoolean(setting, open);
        }
        expand(open);
    };
    function render(matches, grouped, reveal, changed) {
        const wasHidden = section.hidden;
        if (wasHidden !== !matches) section.hidden = !matches;
        if (toggle.hidden === grouped) toggle.hidden = !grouped;
        setText(count, matches);
        // A search or a dedicated sidebar view must never hide matching cards.
        if (!grouped || changed || wasHidden || temporary !== reveal) {
            expand(!grouped || reveal || preferred);
        }
        temporary = reveal;
    }
    return { section, toggle, render };
}

function makeFilterButton(key, icon, label, active = false) {
    const button = createElement('button', `sem-filter${active ? ' is-active' : ''}`);
    button.type = 'button';
    button.dataset.filter = key;
    button.setAttribute('aria-pressed', String(active));
    if (icon) {
        const iconElement = createElement('i', `fa-solid ${icon}`);
        iconElement.setAttribute('aria-hidden', 'true');
        button.appendChild(iconElement);
    }
    button.appendChild(createElement('span', '', label));
    return button;
}

async function confirmBulkDelete(blocks) {
    const names = blocks.map(block => getDisplayName(block) + ' (' + normalizeExtensionName(block.dataset.name) + ')');
    const namesText = names.map(name => '• ' + name).join('\n');
    const message = t('deleteMessage', { count: names.length, names: namesText });
    const popupApi = globalThis.SillyTavern?.getContext?.()?.Popup?.show;

    if (popupApi?.confirm) {
        // Tavern renders strings as markup. Only an affirmative result authorizes deletion.
        const content = createElement('div', '', message);
        content.style.whiteSpace = 'pre-line';
        content.style.textAlign = 'start';
        const result = await popupApi.confirm(t('deleteTitle'), content.outerHTML);
        return result === 1 || result === true;
    }

    return globalThis.confirm(`${t('deleteTitle')}\n\n${message}`);
}

async function deleteExtensionBlock(block) {
    const extensionName = String(block.dataset.name || '');
    const global = Boolean(block.querySelector('.extension_icon .fa-server'));
    const response = await fetch('/api/extensions/delete', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({ extensionName, global }),
    });

    if (!response.ok) {
        throw new Error('Deletion failed');
    }
}

function isGlobalExtensionBlock(block) {
    return Boolean(block.querySelector('.extension_icon .fa-server'));
}

function sanitizeRepositoryUrl(value) {
    if (!value) return '';

    try {
        const url = new URL(String(value));
        if (url.protocol !== 'https:') return '';

        // Git remotes can contain embedded credentials. They must never be exported.
        url.username = '';
        url.password = '';
        url.search = '';
        url.hash = '';
        return url.href;
    } catch {
        return '';
    }
}

async function getExtensionVersionDetails(block, signal) {
    const response = await fetch('/api/extensions/version', {
        signal,
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({
            extensionName: String(block.dataset.name || ''),
            global: isGlobalExtensionBlock(block),
        }),
    });

    if (!response.ok) {
        throw new Error(`${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return {
        branch: typeof data.currentBranchName === 'string' ? data.currentBranchName : '',
        repository: sanitizeRepositoryUrl(data.remoteUrl),
    };
}

async function mapWithConcurrency(items, limit, mapper) {
    const results = new Array(items.length);
    let nextIndex = 0;

    const worker = async () => {
        while (nextIndex < items.length) {
            const index = nextIndex;
            nextIndex += 1;
            results[index] = await mapper(items[index], index);
        }
    };

    await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
    return results;
}

function openExportDialog(root, total, run) {
    const parent = root.closest('dialog');
    const modal = createElement('dialog', 'sem-export');
    modal.setAttribute('aria-label', t('exportTitle'));
    const icon = createElement('i', 'fa-solid fa-file-arrow-down');
    icon.setAttribute('aria-hidden', 'true');
    const badge = createElement('div', 'sem-export-icon');
    badge.append(icon);
    const label = createElement('strong', 'sem-export-count', t('exportCount', { count:total }));
    label.setAttribute('role', 'status');
    const meter = createElement('progress', 'sem-export-progress');
    meter.setAttribute('aria-label', t('exportTitle'));
    meter.max = Math.max(1, total);
    meter.value = 0;
    meter.hidden = true;
    const actions = createElement('footer', 'sem-export-actions');
    const cancel = createElement('button', 'sem-button sem-export-cancel', t('profileCancel'));
    const start = createElement('button', 'sem-button sem-export-start', t('exportStart'));
    start.type = cancel.type = 'button';
    cancel.autofocus = true;
    start.disabled = !total;
    actions.append(cancel, start);
    modal.append(badge, createElement('h3', '', t('exportTitle')), label,
        createElement('p', '', t('exportHint')), meter, actions);
    const controller = new AbortController();
    const { signal } = controller;
    const abort = () => {
        controller.abort();
        if (modal.open) modal.close();
    };
    function update(current) {
        if (signal.aborted) return;
        meter.value = current;
        setText(label, t('profileExporting', { current, total }));
    }
    cancel.onclick = abort;
    modal.oncancel = abort;
    modal.onclose = () => {
        controller.abort();
        modal.remove();
    };
    parent?.addEventListener('close', abort, { signal });
    start.onclick = async () => {
        if (start.disabled || signal.aborted) return;
        start.disabled = true;
        start.hidden = true;
        cancel.focus();
        meter.hidden = false;
        update(0);
        try {
            await run(signal, update);
        } finally {
            if (modal.open) modal.close();
        }
    };
    root.append(modal);
    modal.showModal();
}

function downloadProfile(profile) {
    const blob = new Blob([JSON.stringify(profile, null, 2)], { type: 'application/json;charset=utf-8' });
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = `MistraelSL-Extensions-Backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(href), 1000);
}

function parseProfile(rawText) {
    let value;
    try {
        value = JSON.parse(rawText);
    } catch {
        throw new Error(t('profileInvalid'));
    }

    if (value?.format !== PROFILE_FORMAT
        || value?.version !== PROFILE_VERSION
        || !Array.isArray(value.extensions)
        || value.extensions.length > MAX_PROFILE_EXTENSIONS) {
        throw new Error(t('profileInvalid'));
    }

    const seen = new Set();
    const extensions = [];
    for (const source of value.extensions) {
        if (!source || typeof source !== 'object' || Array.isArray(source)
            || typeof source.id !== 'string'
            || ['displayName', 'repository', 'branch'].some(key => source[key] !== undefined && typeof source[key] !== 'string')
            || (source.enabled !== undefined && typeof source.enabled !== 'boolean')
            || (source.global !== undefined && typeof source.global !== 'boolean')) {
            throw new Error(t('profileInvalid'));
        }

        const id = normalizeExtensionName(source.id);
        const displayName = source.displayName || id;
        const repositoryValue = source.repository || '';
        const branch = source.branch || '';
        const invalidId = !id || id.length > 180 || id === '.' || id === '..'
            || id.includes('/') || id.includes('\\') || /[\u0000-\u001f\u007f]/.test(id);
        const invalidBranch = branch.length > 180 || branch.startsWith('-') || /[\u0000-\u001f\u007f]/.test(branch);
        if (invalidId || invalidBranch || displayName.length > 240) {
            throw new Error(t('profileInvalid'));
        }

        const repository = sanitizeRepositoryUrl(repositoryValue);
        if (repositoryValue && !repository) {
            throw new Error(t('profileInvalidRepository'));
        }

        const deduplicationKey = id.toLocaleLowerCase();
        if (seen.has(deduplicationKey)) throw new Error(t('profileInvalid'));
        seen.add(deduplicationKey);

        extensions.push({
            id,
            displayName,
            repository,
            branch,
            enabled: source.enabled ?? true,
            global: source.global ?? false,
        });
    }

    return extensions;
}

function setButtonText(button, text) {
    const label = button.querySelector('span');
    if (label) label.textContent = text;
}

function showImportPreview(dialog, extensions) {
    return new Promise(resolve => {
        const overlay = createElement('div', 'sem-profile-overlay');
        const modal = createElement('section', 'sem-profile-modal');
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'sem-profile-title');
        modal.tabIndex = -1;

        const header = createElement('header', 'sem-profile-modal-header');
        const headerCopy = createElement('div', 'sem-profile-modal-copy');
        const title = createElement('h3', '', t('profileImportTitle'));
        title.id = 'sem-profile-title';
        headerCopy.append(title, createElement('p', '', t('profileImportHint')));
        const closeButton = createIconButton('fa-xmark', t('profileCancel'), 'sem-profile-close');
        closeButton.querySelector('span')?.remove();
        header.append(headerCopy, closeButton);

        const list = createElement('div', 'sem-profile-list');
        const selectableInputs = [];

        extensions.forEach((item, index) => {
            const installed = findExtension('third-party/' + item.id);
            const isSelf = item.id.localeCompare(SELF_FOLDER, undefined, { sensitivity: 'accent' }) === 0;
            const canSelect = !isSelf && (Boolean(installed) || Boolean(item.repository));
            const row = createElement('label', 'sem-profile-row');
            row.classList.toggle('is-unavailable', !canSelect);

            const checkbox = createElement('input', 'sem-profile-check');
            checkbox.type = 'checkbox';
            checkbox.dataset.index = String(index);
            checkbox.disabled = !canSelect;
            checkbox.checked = canSelect && !installed;
            if (canSelect) selectableInputs.push(checkbox);

            const marker = createElement('span', 'sem-profile-check-visual');
            const copy = createElement('span', 'sem-profile-row-copy');
            const repositoryText = item.repository || item.id;
            const repositoryLine = createElement('small', 'sem-profile-repository', repositoryText);
            repositoryLine.title = repositoryText;
            const branch = item.branch || t('profileDefaultBranch');
            const scope = t(item.global ? 'profileGlobal' : 'profileLocal');
            const detailsLine = createElement('small', 'sem-profile-row-meta', `${t('profileBranch', { branch })} · ${scope}`);
            copy.append(
                createElement('strong', '', item.displayName),
                repositoryLine,
                detailsLine,
            );

            let stateKey = 'profileReady';
            let stateClass = 'is-ready';
            if (isSelf) {
                stateKey = 'profileSelf';
                stateClass = 'is-installed';
            } else if (installed) {
                stateKey = 'profileInstalled';
                stateClass = 'is-installed';
            } else if (!item.repository) {
                stateKey = 'profileUnavailable';
                stateClass = 'is-unavailable';
            }
            const state = createElement('span', `sem-profile-state ${stateClass}`, t(stateKey));
            row.append(checkbox, marker, copy, state);
            list.appendChild(row);
        });

        const footer = createElement('footer', 'sem-profile-modal-footer');
        const selectedCount = createElement('strong', 'sem-profile-selected');
        const cancelButton = createIconButton('fa-xmark', t('profileCancel'));
        const installButton = createIconButton('fa-box-open', t('profileInstall'), 'is-enable');
        footer.append(selectedCount, cancelButton, installButton);
        modal.append(header, list, footer);
        overlay.appendChild(modal);

        let focusableElements = [];
        const updateFocusableElements = () => {
            focusableElements = [...modal.querySelectorAll(
                'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
            )].filter(element => element.getClientRects().length > 0);
        };
        const updateCount = () => {
            const wasDisabled = installButton.disabled;
            const count = selectableInputs.filter(input => input.checked).length;
            selectedCount.textContent = t('profileSelected', { count });
            installButton.disabled = count === 0;
            if (wasDisabled !== installButton.disabled) updateFocusableElements();
        };

        const inertElements = [];
        let finished = false;
        const finish = result => {
            if (finished) return;
            finished = true;
            document.removeEventListener('keydown', onKeyDown, true);
            dialog.removeEventListener('close', cancel);
            inertElements.forEach(([element, wasInert]) => {
                element.inert = wasInert;
            });
            overlay.remove();
            if (!dialog.hasAttribute('tabindex')) dialog.setAttribute('tabindex', '-1');
            dialog.focus();
            resolve(result);
        };
        const cancel = () => finish(null);
        const onKeyDown = event => {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopPropagation();
                cancel();
                return;
            }
            if (event.key !== 'Tab') return;

            const focusable = focusableElements;
            if (!focusable.length) {
                event.preventDefault();
                modal.focus();
                return;
            }

            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            const active = document.activeElement;
            const focusIsOutside = !modal.contains(active) || active === modal;
            if (event.shiftKey && (active === first || focusIsOutside)) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && (active === last || focusIsOutside)) {
                event.preventDefault();
                first.focus();
            }
        };

        list.addEventListener('change', updateCount);
        closeButton.addEventListener('click', cancel);
        cancelButton.addEventListener('click', cancel);
        installButton.addEventListener('click', () => {
            const selected = selectableInputs
                .filter(input => input.checked)
                .map(input => extensions[Number(input.dataset.index)]);
            if (!selected.length) {
                globalThis.toastr?.warning?.(t('profileNothingSelected'));
                return;
            }
            finish(selected);
        });
        overlay.addEventListener('click', event => {
            if (event.target === overlay) cancel();
        });
        document.addEventListener('keydown', onKeyDown, true);
        dialog.addEventListener('close', cancel, { once: true });
        dialog.appendChild(overlay);
        for (const element of [...dialog.children]) {
            if (element === overlay || !(element instanceof HTMLElement)) continue;
            inertElements.push([element, element.inert]);
            element.inert = true;
        }
        updateCount();
        updateFocusableElements();
        closeButton.focus();
    });
}

const GROUPS_KEY = STORAGE_PREFIX + ':groups';

function groupCardId(block) {
    const name = block.dataset.name || getNativeToggle(block)?.dataset.name;
    return (block.querySelector('.sem-select') ? 'external:' : 'builtin:') + normalizeExtensionName(name);
}

function readGroups() {
    try {
        const entries = JSON.parse(readSetting(GROUPS_KEY) || '[]');
        if (!Array.isArray(entries)) return [];
        return entries.filter(item => item && typeof item.name === 'string' && item.name.trim() &&
            typeof item.id === 'string' && Array.isArray(item.members))
            .map(({ id, name, members }) => ({ id, name, members: new Set(members.filter(key => typeof key === 'string')) }));
    } catch {
        return [];
    }
}

function iconOnly(icon, title, className) {
    const button = createIconButton(icon, title, className);
    button.querySelector('span').remove();
    return button;
}

// Only the draft owns selection. No native Tavern checkboxes or message data are changed.
function createGroupEditor({ root, cards, groups, current, initial, onFinish }) {
    const members = new Set(initial);
    const panel = createElement('section', 'sem-builder');
    const title = current ? t('editGroup') : t('createGroup');
    panel.setAttribute('aria-label', title);
    const header = createElement('header', 'sem-builder-header');
    const grip = createElement('div', 'sem-builder-grip');
    grip.title = t('groupMove');
    grip.append(createElement('i', 'fa-solid fa-grip-vertical'), createElement('strong', '', title));
    const dock = iconOnly('fa-arrow-rotate-left', t('groupReset'), 'sem-dock');
    const cancelButton = iconOnly('fa-xmark', t('profileCancel'), 'sem-builder-close');
    header.append(grip, dock, cancelButton);

    const name = createElement('input', 'sem-group-name');
    name.type = 'text';
    name.placeholder = t('groupName');
    name.setAttribute('aria-label', name.placeholder);
    name.autocomplete = 'off';
    name.maxLength = 60;
    name.value = current?.name || '';
    const error = createElement('small', 'sem-group-error');
    error.setAttribute('role', 'alert');
    const bar = createElement('div', 'sem-builder-bar');
    const counter = createIconButton('fa-chevron-down', t('groupMembers'), 'sem-members-count');
    counter.title = t('groupToggle');
    counter.removeAttribute('aria-label');
    counter.setAttribute('aria-expanded', 'false');
    const addVisible = createIconButton('fa-check-double', t('groupAdd'), 'sem-group-add');
    bar.append(counter, addVisible);
    const items = createElement('div', 'sem-members');
    const empty = createElement('div', 'sem-group-empty');
    empty.append(createElement('i', 'fa-solid fa-folder'),
        createElement('span', 'sem-desktop-hint', t('groupHelp')),
        createElement('span', 'sem-touch-hint', t('groupHelpTouch')));
    const footer = createElement('footer', 'sem-builder-footer');
    const done = createIconButton('fa-circle-check', t('groupDone'), 'sem-group-done');
    const removeGroup = iconOnly('fa-trash-can', t('groupDelete'), 'sem-group-delete is-danger');
    removeGroup.hidden = !current;
    footer.append(removeGroup, done);
    panel.append(header, name, error, bar, items, footer);
    const ghost = createElement('div', 'sem-drag-ghost');
    ghost.hidden = true;
    root.append(panel, ghost);
    root.classList.add('sem-building');

    const controller = new AbortController();
    const { signal } = controller;
    let labels = new Map();
    const cardKeys = new WeakMap();
    let drag;
    let suppressClick = null;
    const visible = card => !card.block.hidden && !card.block.parentElement?.hidden && root.contains(card.block);
    function syncVisible() {
        addVisible.disabled = !cards.some(card => !members.has(card.id) && visible(card));
    }
    function validate() {
        const value = name.value.trim();
        const duplicate = groups.some(group => group !== current && normalizeSearch(group.name) === normalizeSearch(value));
        setText(error, duplicate ? t('groupExists') : '');
        name.setAttribute('aria-invalid', String(duplicate));
        done.disabled = !value || duplicate;
    }
    const rows = new Map();
    const marks = new Map();
    function displayMember(id) {
        const row = createElement('div', 'sem-member');
        rows.set(id, row);
        const label = labels.get(id) || id.slice(id.indexOf(':') + 1) + ' · ' + t('groupUnavailable');
        const remove = iconOnly('fa-xmark', t('groupRemove') + ' · ' + label, 'sem-remove-member');
        remove.onclick = () => {
            changeMember(id, false);
            counter.focus({ preventScroll: true });
        };
        row.append(createElement('span', '', label), remove);
        return row;
    }
    function updateCount() {
        setText(counter.querySelector('span'), t('groupMembers') + ' · ' + members.size);
        syncVisible();
    }
    function markCard(id) {
        const entry = marks.get(id);
        if (!entry) return;
        const selected = members.has(id);
        entry.block.classList.toggle('sem-member-chosen', selected);
        entry.button.setAttribute('aria-pressed', String(selected));
        entry.button.querySelector('i').className = selected ? 'fa-solid fa-circle-check' : 'fa-solid fa-plus';
    }
    function changeMember(id, add) {
        if (add === members.has(id)) return;
        if (add) {
            members.add(id);
            empty.remove();
            items.append(displayMember(id));
            items.scrollTop = items.scrollHeight;
        } else {
            members.delete(id);
            rows.get(id)?.remove();
            rows.delete(id);
            if (!members.size) items.append(empty);
        }
        markCard(id);
        updateCount();
    }
    function refresh() {
        labels = new Map();
        rows.clear();
        marks.clear();
        for (const { id, block } of cards) {
            cardKeys.set(block, id);
            const label = getDisplayName(block);
            labels.set(id, label);
            let pick = block.querySelector('.sem-pick');
            if (!pick) {
                pick = iconOnly('fa-plus', t('groupSelect') + ' · ' + label, 'sem-pick');
                block.append(pick);
            }
            marks.set(id, { block, button:pick });
            markCard(id);
        }
        items.replaceChildren(...(members.size ? Array.from(members, displayMember) : [empty]));
        updateCount();
    }

    // A manual popover stays a descendant of the modal for focus and events,
    // but is painted in the top layer outside the clipped Tavern dialog.
    const topLayer = typeof panel.showPopover === 'function';
    function lift(element) {
        if (!topLayer || element.matches(':popover-open')) return;
        element.popover = 'manual';
        element.showPopover();
    }
    function lower(element) {
        if (!topLayer || !element.hasAttribute('popover')) return;
        if (element.matches(':popover-open')) element.hidePopover();
        element.removeAttribute('popover');
    }
    function bounds() {
        if (!topLayer) return root.getBoundingClientRect();
        const view = window.visualViewport;
        return {
            left:view?.offsetLeft || 0, top:view?.offsetTop || 0,
            width:view?.width ?? window.innerWidth, height:view?.height ?? window.innerHeight,
        };
    }
    function resetPosition() {
        lower(panel);
        panel.classList.remove('sem-moved');
        root.classList.remove('sem-floating');
        panel.style.removeProperty('--sem-x');
        panel.style.removeProperty('--sem-y');
    }
    function place(element, x, y) {
        const area = bounds();
        const left = Math.max(6, Math.min(x - area.left, area.width - element.offsetWidth - 6));
        const top = Math.max(6, Math.min(y - area.top, area.height - element.offsetHeight - 6));
        element.style.setProperty('--sem-x', (topLayer ? area.left + left : left) + 'px');
        element.style.setProperty('--sem-y', (topLayer ? area.top + top : top) + 'px');
    }
    function position(x, y) {
        if (!panel.classList.contains('sem-moved')) {
            panel.classList.add('sem-moved');
            root.classList.add('sem-floating');
            lift(panel);
        }
        place(panel, x, y);
    }
    function keepInView() {
        if (!panel.isConnected || !panel.classList.contains('sem-moved')) return;
        if (getComputedStyle(panel).getPropertyValue('--sem-sheet').trim() === '1') {
            stopDrag();
            resetPosition();
            return;
        }
        const rect = panel.getBoundingClientRect();
        place(panel, rect.left, rect.top);
    }
    const resize = new ResizeObserver(keepInView);
    resize.observe(root);
    resize.observe(panel);
    window.addEventListener('blur', stopDrag, { signal });
    window.addEventListener('resize', keepInView, { signal });
    window.visualViewport?.addEventListener('resize', keepInView, { signal });
    window.visualViewport?.addEventListener('scroll', keepInView, { signal });
    dock.onclick = resetPosition;
    counter.onclick = () => {
        const expanded = root.classList.toggle('sem-show-members');
        counter.setAttribute('aria-expanded', String(expanded));
    };
    addVisible.onclick = () => {
        const added = document.createDocumentFragment();
        for (const card of cards) {
            if (members.has(card.id) || !visible(card)) continue;
            members.add(card.id);
            added.append(displayMember(card.id));
            markCard(card.id);
        }
        if (members.size) empty.remove();
        items.append(added);
        updateCount();
    };
    name.oninput = validate;
    name.onkeydown = event => {
        if (event.key === 'Enter' && !event.isComposing) {
            event.preventDefault();
            done.click();
        }
    };
    name.addEventListener('focus', () => {
        root.classList.remove('sem-show-members');
        counter.setAttribute('aria-expanded', 'false');
    });

    function stopDrag() {
        if (!drag) return;
        const { source, pointer } = drag;
        drag = null;
        if (source.hasPointerCapture(pointer)) source.releasePointerCapture(pointer);
        panel.classList.remove('sem-over');
        lower(ghost);
        ghost.hidden = true;
    }
    root.addEventListener('pointerdown', event => {
        suppressClick = null;
        if (event.button !== 0 || !event.isPrimary || drag) return;
        const moving = grip.contains(event.target);
        const block = event.target.closest('.sem-card');
        if (!moving && !block) return;
        const sheet = getComputedStyle(panel).getPropertyValue('--sem-sheet').trim() === '1';
        // Let the browser pan the library except on the tablet drag handle.
        if (!moving && event.pointerType === 'touch' && (sheet || !event.target.closest('.sem-pick'))) {
            drag = { tap:true, source:block, pointer:event.pointerId, x:event.clientX, y:event.clientY };
            return;
        }
        if (sheet) return;
        const rect = panel.getBoundingClientRect();
        const source = moving ? grip : block;
        drag = { source, moving, pointer:event.pointerId, x:event.clientX, y:event.clientY,
            dx:event.clientX - rect.left, dy:event.clientY - rect.top };
        source.setPointerCapture(event.pointerId);
    }, { signal });
    root.addEventListener('dragstart', event => {
        if (event.target.closest('.sem-card')) event.preventDefault();
    }, { signal });
    const overPanel = event => {
        const box = panel.getBoundingClientRect();
        return event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    };
    root.addEventListener('pointermove', event => {
        if (!drag || drag.pointer !== event.pointerId) return;
        if (!drag.started && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) return;
        if (drag.tap) { stopDrag(); return; }
        drag.started = true;
        const { clientX:x, clientY:y } = event;
        if (drag.moving) {
            position(x - drag.dx, y - drag.dy);
        } else {
            panel.classList.toggle('sem-over', overPanel(event));
            if (ghost.hidden) {
                ghost.textContent = labels.get(cardKeys.get(drag.source));
                ghost.hidden = false;
                lift(ghost);
            }
            place(ghost, x + 10, y - 38);
        }
    }, { signal });
    root.addEventListener('pointerup', event => {
        if (!drag || drag.pointer !== event.pointerId) return;
        if (drag.tap && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 6) {
            suppressClick = drag.source;
            const id = cardKeys.get(drag.source);
            changeMember(id, !members.has(id));
        } else if (drag.started && !drag.moving) {
            suppressClick = drag.source;
            if (overPanel(event)) changeMember(cardKeys.get(drag.source), true);
        }
        stopDrag();
    }, { signal });
    for (const type of ['pointercancel', 'lostpointercapture']) {
        root.addEventListener(type, event => {
            if (drag?.pointer === event.pointerId) stopDrag();
        }, { signal });
    }

    function finish(result) {
        stopDrag();
        lower(panel);
        resize.disconnect();
        controller.abort();
        root.classList.remove('sem-building', 'sem-show-members', 'sem-floating');
        for (const { block } of cards) {
            block.querySelector('.sem-pick')?.remove();
            block.classList.remove('sem-member-chosen');
        }
        panel.remove();
        ghost.remove();
        onFinish(result);
    }
    const cancel = () => finish(null);
    cancelButton.onclick = cancel;
    root.closest('dialog')?.addEventListener('close', cancel, { signal });
    removeGroup.onclick = () => {
        if (current && window.confirm(t('groupConfirm'))) finish({ remove:true });
    };
    done.onclick = () => {
        validate();
        if (!done.disabled) finish({ name:name.value.trim(), members });
    };
    validate();
    refresh();
    const frame = root.getBoundingClientRect();
    const area = bounds();
    if (topLayer && area.left + area.width - frame.right >= panel.offsetWidth + 20 &&
        getComputedStyle(panel).getPropertyValue('--sem-sheet').trim() !== '1') {
        position(frame.right + 12, frame.top + 14);
    }
    if (!matchMedia('(pointer:coarse)').matches) name.focus({ preventScroll:true });
    return { refresh, syncVisible, cancel, pick(block, event) {
        if (event.detail && suppressClick === block) { suppressClick = null; return; }
        const id = cardKeys.get(block);
        if (id) changeMember(id, !members.has(id));
    } };
}

// SillyTavern пересоздаёт окно после смены порядка сортировки.
let sortRestore = null;
let sortExpiry;
function clearSortRestore() {
    clearTimeout(sortExpiry);
    sortRestore = null;
}

function enhanceManager(root) {
    if (!(root instanceof HTMLElement) || root.dataset.semEnhanced === 'true') return;

    const dialog = root.closest('.popup');
    const nativeToolbar = root.querySelector(':scope > .extensions_toolbar');
    const allBlocks = [...root.querySelectorAll('.extension_block')];
    const externalMarker = root.querySelector('.third_party_toolbar, .btn_delete, .extension_toggle input[data-name^="third-party/"]');
    const externalContainer = findDirectChild(root, externalMarker);
    if (!externalContainer) return;
    const builtInBlocks = allBlocks.filter(block => !externalContainer.contains(block));
    const builtInContainer = findDirectChild(root, builtInBlocks[0]);
    if (!builtInContainer || builtInContainer === externalContainer ||
        builtInBlocks.some(block => !builtInContainer.contains(block))) return;
    const externalBlocks = allBlocks.filter(block => externalContainer.contains(block));
    locale = getLanguage();

    root.dataset.semEnhanced = 'true';
    root.classList.add('sem-root');
    dialog?.classList.add('sem-dialog');

    const toolbarParent = externalContainer.querySelector('.third_party_toolbar')?.parentElement;
    const externalHeader = toolbarParent !== externalContainer ? toolbarParent : null;
    const externalActions = externalHeader?.querySelector('.third_party_toolbar') || null;
    externalActions?.classList.add('sem-native-bulk-hidden');
    if (externalActions) externalHeader?.classList.add('sem-native-bulk-header-hidden');
    const builtInHeading = builtInContainer.querySelector(':scope > h3');
    const externalHeading = externalHeader?.querySelector('h3');
    builtInHeading?.remove();
    externalHeading?.remove();
    if (externalHeader && !externalHeader.children.length) externalHeader.remove();

    builtInBlocks.forEach(block => decorateBlock(block, false));
    externalBlocks.forEach(block => decorateBlock(block, true));
    decorateNativeToolbar(nativeToolbar);

    const sidebar = createElement('aside', 'sem-sidebar');
    const brand = createElement('div', 'sem-brand', 'MistraelSL');
    const star = createElement('span', 'sem-star');
    star.innerHTML = '<svg aria-hidden="true" viewBox="0 0 42 42" fill="currentColor"><path d="M21 0Q24 17 42 21Q24 24 21 42Q17 24 0 21Q17 17 21 0"/><path opacity=".6" d="M5 5L21 15L37 5L27 21L37 37L21 27L5 37L15 21Z"/></svg>';
    brand.prepend(star);
    const hero = createElement('header', 'sem-hero');
    const views = createElement('div', 'sem-views');
    const tiles = createIconButton('fa-cubes-stacked', t('tiles'));
    const list = createIconButton('fa-list', t('list'));
    views.append(tiles, list);
    function setList(enabled) {
        root.classList.toggle('sem-list', enabled);
        list.setAttribute('aria-pressed', String(enabled));
        tiles.setAttribute('aria-pressed', String(!enabled));
    }
    setList(getStorageBoolean('list', false));
    for (const button of [tiles, list]) {
        button.onclick = () => {
            setList(button === list);
            setStorageBoolean('list', button === list);
        };
    }
    const settingsButton = createIconButton('fa-gear', t('appearanceOpen'), 'sem-settings-button');
    const menu = createIconButton('fa-bars', t('library'), 'sem-menu');
    const shade = createElement('div', 'sem-shade');
    const heading = createElement('h2', '', t('title'));
    function showMenu(open) {
        root.classList.toggle('sem-nav-open', open);
        menu.setAttribute('aria-expanded', String(open));
        if (open) sidebar.querySelector('.is-active')?.focus();
        else if (sidebar.contains(document.activeElement)) menu.focus();
    }
    menu.onclick = () => showMenu(!root.classList.contains('sem-nav-open'));
    menu.setAttribute('aria-expanded', 'false');
    shade.onclick = () => showMenu(false);
    hero.append(menu, heading, views);
    const appearancePanel = makeAppearancePanel(dialog || root, settingsButton);

    const commandBar = createElement('div', 'sem-command-bar');
    const searchWrap = createElement('div', 'sem-search');
    const searchIcon = createElement('i', 'fa-solid fa-magnifying-glass');
    searchIcon.setAttribute('aria-hidden', 'true');
    const search = createElement('input', 'text_pole sem-search-input');
    search.type = 'search';
    search.placeholder = t('search');
    search.setAttribute('aria-label', t('search'));
    const clearSearch = createIconButton('fa-xmark', t('clearSearch'), 'sem-clear');
    clearSearch.hidden = true;
    clearSearch.querySelector('span').remove();
    const resultCount = createElement('span', 'sem-results');
    resultCount.setAttribute('role', 'status');
    searchWrap.append(searchIcon, search, resultCount, clearSearch);
    commandBar.appendChild(searchWrap);
    const toolbarButtons = nativeToolbar?.querySelectorAll(':scope > .sem-native-action');
    const sortButton = toolbarButtons?.length >= 3 ? toolbarButtons[toolbarButtons.length - 1] : null;
    if (sortButton) {
        sortButton.classList.add('sem-sort');
        sortButton.title = sortButton.textContent.trim() || t('sort');
        sortButton.setAttribute('aria-label', sortButton.title);
        commandBar.append(sortButton);
    }
    if (nativeToolbar) {
        const more = createIconButton('fa-arrows-rotate', t('nativeActions'), 'sem-more');
        more.setAttribute('aria-expanded', 'false');
        more.onclick = () => more.setAttribute('aria-expanded', String(sidebar.classList.toggle('is-open')));
        sidebar.append(more, nativeToolbar);
    }

    const filterBar = createElement('div', 'sem-filter-bar');
    const filterOptions = createElement('div', 'sem-filter-options');
    const quickSelectButton = makeFilterButton('select-mode', 'fa-object-group', t('selectMode'));
    quickSelectButton.classList.add('sem-quick-select');
    const profileActions = createElement('div', 'sem-profile-actions');
    profileActions.setAttribute('aria-label', t('profileActions'));
    const exportButton = createIconButton('fa-file-arrow-down', t('exportProfile'), 'sem-profile-button');
    const importButton = createIconButton('fa-file-arrow-up', t('importProfile'), 'sem-profile-button');
    const profileInput = createElement('input', 'sem-profile-input');
    profileInput.type = 'file';
    profileInput.accept = '.json,application/json';
    profileInput.hidden = true;
    profileActions.append(exportButton, importButton);
    filterOptions.append(
        makeFilterButton('all', 'fa-layer-group', t('all'), true),
        makeFilterButton('external', 'fa-puzzle-piece', t('thirdParty')),
        makeFilterButton('builtin', 'fa-cubes-stacked', t('builtIn')),
        makeFilterButton('enabled', 'fa-circle-check', t('enabled')),
        makeFilterButton('disabled', 'fa-circle-pause', t('disabled')),
        makeFilterButton('updates', 'fa-cloud-arrow-down', t('updateAvailable')),
    );
    filterBar.append(filterOptions);
    const landscape = createElement('div', 'sem-landscape');
    landscape.setAttribute('aria-hidden', 'true');
    landscape.innerHTML = mountainScene();
    const install = createIconButton('fa-plus', t('install'), 'sem-install');
    const groupNav = createElement('div', 'sem-group-nav');
    const createGroup = createIconButton('fa-plus', t('createGroup'), 'sem-create-group');
    sidebar.prepend(brand, install, createElement('small', 'sem-caption', t('library')), filterBar,
        createElement('small', 'sem-caption', t('groups')), createGroup, groupNav,
        createElement('small', 'sem-caption', t('tools')));
    sidebar.append(profileActions, settingsButton, landscape);
    hero.append(quickSelectButton);

    const selectionBar = createElement('div', 'sem-selection-bar');
    selectionBar.hidden = true;
    const selectionCount = createElement('strong', 'sem-selection-count');
    selectionCount.setAttribute('role', 'status');
    const summary = createElement('span', '', t('selectionSummary', { count: 0 }));
    const smallCount = createElement('span', 'sem-small-count', '0');
    smallCount.setAttribute('aria-hidden', 'true');
    selectionCount.append(summary, smallCount);
    const selectVisibleButton = createIconButton('fa-check-double', t('selectVisible'));
    const cancelButton = createIconButton('fa-xmark', t('cancelSelection'));
    const enableButton = createIconButton('fa-power-off', t('enableSelected'), 'is-enable');
    const disableButton = createIconButton('fa-circle-pause', t('disableSelected'));
    const deleteButton = createIconButton('fa-trash-can', t('deleteSelected'), 'is-danger');
    const progress = createElement('span', 'sem-selection-progress');
    selectionBar.append(selectionCount, progress, selectVisibleButton, cancelButton, enableButton, disableButton, deleteButton);

    const builtInSection = makeSection(builtInContainer, 'builtin', t('builtIn'));
    const externalSection = makeSection(externalContainer, 'external', t('thirdParty'));

    const modulesElement = [...root.children].find(child => {
        return child.querySelector?.('h3') && !child.querySelector('.extension_block');
    });
    if (modulesElement) {
        modulesElement.classList.add('sem-modules');
        const heading = modulesElement.querySelector('h3');
        if (heading) heading.textContent = t('modules');
    }

    const errorBlocks = [...root.children].filter(child => child.classList.contains('info-block'));
    const tools = createElement('div', 'sem-tools');
    const library = createElement('div', 'sem-library');

    tools.append(hero, commandBar, selectionBar);
    library.append(tools, ...errorBlocks, builtInSection.section, externalSection.section);
    if (modulesElement) library.appendChild(modulesElement);
    root.prepend(sidebar, shade, library, profileInput, appearancePanel);
    sidebar.addEventListener('click', event => {
        if (event.target.closest('button:not(.sem-more)')) showMenu(false);
    }, true);

    let activeFilter = 'all';
    let selectionMode = false;
    let operationBusy = false;
    const noResults = createElement('div', 'sem-empty', t('noResults'));
    const resetFilters = createElement('button', 'sem-button', t('resetFilters'));
    resetFilters.type = 'button';
    noResults.append(resetFilters);
    noResults.hidden = true;
    library.insertBefore(noResults, modulesElement || null);

    const searchIndex = block => normalizeSearch([getDisplayName(block), block.dataset.name, block.querySelector('.extension_author')?.textContent].join(' '));
    const indexCard = block => ({
        block,
        id: groupCardId(block),
        toggle: getNativeToggle(block),
        update: block.querySelector('.btn_update'),
        check: block.querySelector('.sem-select'),
        text: searchIndex(block),
    });
    const cards = allBlocks.map(indexCard);
    let activeGroup = null;
    let editor = null;
    const selectable = cards.filter(card => card.check && !card.check.disabled);
    const visibleCards = () => externalContainer.hidden ? [] : selectable.filter(card => !card.block.hidden && externalContainer.contains(card.block));
    const getSelectedBlocks = () => visibleCards().filter(card => card.check.checked).map(card => card.block);

    const updateSelection = () => {
        const visible = selectionMode ? visibleCards() : [];
        const selected = visible.filter(card => card.check.checked);
        selectionBar.hidden = !selectionMode;
        setText(summary, t('selectionSummary', { count: selected.length }));
        setText(smallCount, selected.length);
        const label = t(visible.length && visible.length === selected.length ? 'clearVisible' : 'selectVisible');
        setText(selectVisibleButton.querySelector('span'), label);
        selectVisibleButton.title = label;
        selectVisibleButton.setAttribute('aria-label', label);
        root.classList.toggle('has-selection', selected.length > 0);
        selectionBar.querySelectorAll('button').forEach(button => {
            button.disabled = operationBusy;
        });
        if (!operationBusy) {
            selectVisibleButton.disabled = !visible.length;
            enableButton.disabled = !selected.some(card => card.toggle && !card.toggle.disabled && !card.toggle.checked);
            disableButton.disabled = !selected.some(card => card.toggle && !card.toggle.disabled && card.toggle.checked);
            deleteButton.disabled = !selected.length || selected.some(card => !canDelete(card.block));
        }
    };

    const setOperationBusy = busy => {
        operationBusy = Boolean(busy);
        exportButton.disabled = operationBusy;
        importButton.disabled = operationBusy;
        quickSelectButton.disabled = operationBusy;
        root.setAttribute('aria-busy', String(operationBusy));
        install.disabled = operationBusy;
        createGroup.disabled = operationBusy;
        groupNav.inert = operationBusy;
        if (nativeToolbar) nativeToolbar.inert = operationBusy;
        for (const element of [commandBar, filterOptions, builtInSection.section, externalSection.section]) {
            element.inert = operationBusy;
        }
        updateSelection();
    };

    const setSelectionMode = enabled => {
        closeActions();
        selectionMode = Boolean(enabled);
        root.classList.toggle('is-selection-mode', selectionMode);
        quickSelectButton.classList.toggle('is-active', selectionMode);
        quickSelectButton.setAttribute('aria-pressed', String(selectionMode));

        if (!selectionMode) {
            clearSelection();
            selectionBar.hidden = true;
            root.classList.remove('has-selection');
        }
        applyFilters(true);
    };

    const counts = new Map([...filterOptions.children].map(filter => {
        const label = createElement('small', 'sem-count');
        filter.append(label);
        return [filter.dataset.filter, label];
    }));
    const clearSelection = () => {
        for (const { check } of selectable) check.checked = false;
    };

    let frame = 0;
    const applyFilters = (changed = false) => {
        cancelAnimationFrame(frame);
        frame = 0;
        if (!root.isConnected) return;
        const words = normalizeSearch(search.value).split(' ').filter(Boolean);
        const totals = { all: 0, enabled: 0, disabled: 0, updates: 0, builtin: 0, external: 0 };
        let builtin = 0, external = 0;
        for (const card of cards) {
            const { block, toggle, check, update } = card;
            if (!block.isConnected) continue;
            const matches = (!selectionMode || Boolean(check)) && words.every(word => card.text.includes(word));
            const state = toggle?.checked ? 'enabled' : 'disabled';
            const outdated = Boolean(update) && !update.hidden && !update.classList.contains('displayNone');
            if (matches) {
                totals.all++;
                totals[check ? 'external' : 'builtin']++;
                totals[state]++;
                if (outdated) totals.updates++;
            }
            const visible = matches && (activeGroup ? activeGroup.members.has(card.id) : activeFilter === 'all' || activeFilter === state ||
                activeFilter === (check ? 'external' : 'builtin') ||
                (activeFilter === 'updates' && outdated));
            if (block.hidden === visible) block.hidden = !visible;
            if (!visible && check?.checked) check.checked = false;
            if (visible) {
                if (check) external++;
                else builtin++;
            }
        }
        for (const [key, node] of counts) setText(node, totals[key]);
        const grouped = !activeGroup && ['all', 'enabled', 'disabled'].includes(activeFilter);
        const reveal = words.length > 0 || selectionMode;
        builtInSection.render(builtin, grouped, reveal, changed);
        externalSection.render(external, grouped, reveal, changed);
        if (openCard?.hidden) closeActions();
        const found = builtin + external;
        if (noResults.hidden !== Boolean(found)) noResults.hidden = Boolean(found);
        if (clearSearch.hidden === Boolean(search.value)) clearSearch.hidden = !search.value;
        setText(resultCount, words.length ? t('results', { count: found }) : '');
        if (selectionMode) updateSelection();
        editor?.syncVisible();
    };
    const scheduleFilter = () => {
        if (!frame) frame = requestAnimationFrame(() => applyFilters());
    };
    function changeFilter(key, group = null) {
        if (key === 'builtin' && selectionMode) setSelectionMode(false);
        quickSelectButton.hidden = key === 'builtin' || Boolean(editor);
        activeGroup = group;
        activeFilter = key;
        groupNav.querySelectorAll('.sem-group-link').forEach(button => {
            const active = button.dataset.group === group?.id;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        setText(heading, group?.name ?? (key === 'all' ? t('title') : filterOptions.querySelector('[data-filter="' + key + '"] span').textContent));
        library.scrollTop = 0;
        if (root.parentElement?.classList.contains('popup-content')) root.parentElement.scrollTop = 0;
        for (const filter of filterOptions.children) {
            const active = filter.dataset.filter === key;
            filter.classList.toggle('is-active', active);
            filter.setAttribute('aria-pressed', String(active));
        }
        applyFilters(true);
    }
    filterOptions.addEventListener('click', event => {
        const button = event.target.closest('.sem-filter');
        if (button && !operationBusy) changeFilter(button.dataset.filter);
    });
    const groups = readGroups();
    sortButton?.addEventListener('click', () => {
        clearSortRestore();
        sortRestore = {
            filter: activeFilter, groupId: activeGroup?.id, query: search.value,
            selectionMode, checked: new Set(selectable.filter(c => c.check.checked).map(c => c.id)),
        };
        sortExpiry = setTimeout(clearSortRestore, 15000);
    }, { capture: true });
    function renderGroupNav() {
        const ids = new Set(cards.map(card => card.id));
        groupNav.replaceChildren(...groups.map(group => {
            const row = createElement('div', 'sem-group-row');
            const button = createIconButton('fa-folder', group.name, 'sem-group-link');
            button.dataset.group = group.id;
            const count = [...group.members].filter(id => ids.has(id)).length;
            button.append(createElement('small', 'sem-count', String(count)));
            button.classList.toggle('is-active', activeGroup === group);
            button.setAttribute('aria-pressed', String(activeGroup === group));
            button.onclick = () => {
                if (operationBusy || editor) return;
                search.value = '';
                changeFilter('group', group);
            };
            const edit = iconOnly('fa-pen', t('editGroup') + ' · ' + group.name, 'sem-edit-group');
            edit.onclick = () => openGroupEditor(group);
            row.append(button, edit);
            return row;
        }));
    }
    function openGroupEditor(current = null) {
        if (operationBusy || editor) return;
        closeActions();
        if (appearancePanel.open) appearancePanel.close();
        if (sidebar.classList.contains('is-open')) sidebar.querySelector('.sem-more').click();
        const initial = current ? current.members : getSelectedBlocks().map(groupCardId);
        if (selectionMode) setSelectionMode(false);
        const previous = { key:activeFilter, group:activeGroup, text:search.value, top:library.scrollTop };
        if (current || activeGroup) {
            search.value = '';
            changeFilter('all');
        }
        const controls = [createGroup, groupNav, install, settingsButton, profileActions,
            sidebar.querySelector('.sem-more'), nativeToolbar, sortButton].filter(Boolean);
        controls.forEach(control => control.inert = true);
        quickSelectButton.hidden = true;
        editor = createGroupEditor({ root, cards, groups, current, initial, onFinish(result) {
            editor = null;
            controls.forEach(control => control.inert = false);
            if (!result) {
                search.value = previous.text;
                changeFilter(previous.key, previous.group);
                library.scrollTop = previous.top;
                return;
            }
            let saved = null;
            if (result.remove) {
                groups.splice(groups.indexOf(current), 1);
            } else {
                saved = current || { id:globalThis.crypto.randomUUID?.() || Date.now().toString(36) };
                saved.name = result.name;
                saved.members = result.members;
                if (!current) groups.push(saved);
            }
            writeSetting(GROUPS_KEY, JSON.stringify(groups.map(group => ({ ...group, members:[...group.members] }))));
            if (sessionSettings.has(GROUPS_KEY)) globalThis.toastr?.warning?.(t('groupStorage'));
            renderGroupNav();
            search.value = '';
            changeFilter(saved ? 'group' : 'all', saved);
        } });
    }
    createGroup.onclick = () => openGroupEditor();
    renderGroupNav();
    quickSelectButton.onclick = () => setSelectionMode(!selectionMode);
    externalSection.toggle.addEventListener('click', () => {
        if (selectionMode && externalContainer.hidden) {
            clearSelection();
            updateSelection();
        }
    });

    search.addEventListener('input', () => {
        library.scrollTop = 0;
        applyFilters(true);
    });
    clearSearch.onclick = () => { search.value = ''; library.scrollTop = 0; applyFilters(true); search.focus(); };
    resetFilters.onclick = () => { search.value = ''; changeFilter('all'); search.focus(); };

    root.addEventListener('change', event => {
        if (event.target.matches('.sem-select')) updateSelection();
        if (event.target.matches('.extension_toggle input')) {
            refreshBlockState(event.target.closest('.sem-card'));
            applyFilters();
        }
    });
    root.addEventListener('click', event => {
        const target = event.target;
        const card = target.closest('.sem-card');
        if (openCard && !openCard.contains(target)) closeActions();
        if (!card || operationBusy) return;
        if (editor) {
            event.preventDefault();
            event.stopImmediatePropagation();
            editor.pick(card, event);
            return;
        }
        if (target.closest('.sem-details')) {
            if (openCard === card) closeActions();
            else {
                openCard = card;
                card.classList.add('sem-expanded');
                card.querySelector('.sem-details').setAttribute('aria-expanded', 'true');
                const actions = card.querySelector('.extension_actions');
                const bottom = actions.getBoundingClientRect().bottom - library.getBoundingClientRect().bottom;
                if (bottom > 0) library.scrollBy(0, bottom + 8);
            }
        } else if (selectionMode && !target.closest('.sem-select-wrap, input, button')) {
            event.preventDefault();
            card.querySelector('.sem-select:not(:disabled)')?.click();
        }
    }, true);
    let openCard;
    function closeActions() {
        openCard?.classList.remove('sem-expanded');
        openCard?.querySelector('.sem-details')?.setAttribute('aria-expanded', 'false');
        openCard = null;
    }
    root.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || operationBusy || appearancePanel.contains(event.target) || event.target.closest('.sem-installer, .sem-export')) return;
        if (root.classList.contains('sem-nav-open')) showMenu(false);
        else if (openCard) { openCard.querySelector('.sem-details')?.focus(); closeActions(); }
        else if (search.value && event.target === search) clearSearch.click();
        else if (editor) editor.cancel();
        else if (search.value) clearSearch.click();
        else if (selectionMode) setSelectionMode(false);
        else if (sidebar.classList.contains('is-open')) sidebar.querySelector('.sem-more').click();
        else return;
        event.preventDefault();
        event.stopPropagation();
    }, true);
    selectVisibleButton.onclick = () => {
        const visible = visibleCards();
        const select = visible.some(card => !card.check.checked);
        for (const card of visible) card.check.checked = select;
        updateSelection();
    };
    cancelButton.addEventListener('click', () => setSelectionMode(false));

    const toggleSelected = async enable => {
        if (operationBusy) return;
        const selected = getSelectedBlocks();
        if (!selected.length || !selectionMode) return;

        setOperationBusy(true);
        let success = 0;
        let failed = 0;
        try {
            for (const block of selected) {
                if (!root.isConnected || !externalContainer.contains(block)) break;
                const toggle = getNativeToggle(block);
                if (!toggle || toggle.disabled || Boolean(toggle.checked) === enable) continue;

                toggle.disabled = true;
                try {
                    const current = findExtension(toggle.dataset.name || normalizeExtensionName(block.dataset.name));
                    const extensionName = current?.name || String(toggle.dataset.name || '');
                    if (!extensionName) throw new Error('Missing extension name');
                    if (enable) {
                        await enableExtension(extensionName, false);
                    } else {
                        await disableExtension(extensionName, false);
                    }
                    toggle.checked = enable;
                    toggle.classList.toggle('toggle_enable', !enable);
                    toggle.classList.toggle('toggle_disable', enable);
                    toggle.classList.toggle('checkbox_disabled', !enable);
                    success += 1;
                } catch {
                    failed += 1;
                } finally {
                    toggle.disabled = false;
                    refreshBlockState(block);
                }
            }
        } finally {
            applyFilters();
            setOperationBusy(false);
        }

        if (failed > 0 && success > 0) {
            globalThis.toastr?.warning?.(t('togglePartial', { success, failed }));
        } else if (failed > 0) {
            globalThis.toastr?.error?.(t('toggleFailed'));
        }
    };
    enableButton.addEventListener('click', () => toggleSelected(true));
    disableButton.addEventListener('click', () => toggleSelected(false));

    deleteButton.addEventListener('click', async () => {
        if (operationBusy) return;
        const selected = getSelectedBlocks();
        if (!selectionMode || !selected.length || !selected.every(canDelete)) return;
        const ids = selected.map(block => block.dataset.name);

        setOperationBusy(true);
        let confirmed;
        try {
            confirmed = await confirmBulkDelete(selected);
        } catch {
            globalThis.toastr?.error?.(t('deleteFailed'));
            setOperationBusy(false);
            return;
        }
        if (!confirmed || !root.isConnected || selected.some((block, i) =>
            !externalContainer.contains(block) || block.dataset.name !== ids[i] || !canDelete(block))) {
            setOperationBusy(false);
            return;
        }

        selectionBar.classList.add('is-busy');
        let success = 0;
        let failed = 0;

        for (let index = 0; index < selected.length; index += 1) {
            const block = selected[index];
            if (!root.isConnected || !externalContainer.contains(block) ||
                block.dataset.name !== ids[index] || !canDelete(block)) {
                failed += selected.length - index;
                break;
            }
            progress.textContent = t('deleting', { current: index + 1, total: selected.length });
            try {
                await deleteExtensionBlock(block);
                block.remove();
                success += 1;
            } catch {
                failed += 1;
                block.classList.add('sem-delete-failed');
            }
        }

        progress.textContent = '';
        updateSelection();
        applyFilters();
        const toastr = globalThis.toastr;
        if (failed === 0) {
            toastr?.success?.(t('deleteComplete', { count: success }));
        } else if (success > 0) {
            toastr?.warning?.(t('deletePartial', { success, failed }));
        } else {
            toastr?.error?.(t('deleteFailed'));
        }

        if (success > 0) {
            window.setTimeout(() => location.reload(), 1400);
        } else {
            selectionBar.classList.remove('is-busy');
            setOperationBusy(false);
        }
    });

    exportButton.setAttribute('aria-haspopup', 'dialog');
    exportButton.addEventListener('click', () => {
        if (operationBusy || root.querySelector('.sem-export[open]')) return;
        const blocks = externalBlocks.filter(block => block.isConnected);
        openExportDialog(root, blocks.length, (signal, update) => exportProfile(blocks, signal, update));
    });

    async function exportProfile(blocksToExport, signal, update) {
        setOperationBusy(true);
        let completed = 0;

        try {
            const extensions = await mapWithConcurrency(blocksToExport, 3, async block => {
                signal.throwIfAborted();
                let versionDetails = { branch: '', repository: '' };
                try {
                    versionDetails = await getExtensionVersionDetails(block, signal);
                } catch {
                    signal.throwIfAborted();
                    // A missing remote is counted in the export summary.
                }
                update(++completed);

                return {
                    id: normalizeExtensionName(block.dataset.name),
                    displayName: getDisplayName(block),
                    repository: versionDetails.repository,
                    branch: versionDetails.branch,
                    enabled: isEnabled(block),
                    global: isGlobalExtensionBlock(block),
                };
            });

            const context = globalThis.SillyTavern?.getContext?.();
            const profile = {
                format: PROFILE_FORMAT,
                version: PROFILE_VERSION,
                createdAt: new Date().toISOString(),
                createdBy: EXTENSION_NAME,
                sillyTavernVersion: typeof context?.version === 'string' ? context.version : '',
                extensions,
            };
            if (signal.aborted || !root.isConnected || dialog?.open === false) return;
            downloadProfile(profile);

            const unavailable = extensions.filter(item => !item.repository).length;
            if (unavailable > 0) {
                globalThis.toastr?.warning?.(t('profileExportPartial', { count: unavailable }));
            } else {
                globalThis.toastr?.success?.(t('profileExported', { count: extensions.length }));
            }
        } catch {
            if (!signal.aborted) globalThis.toastr?.error?.(t('profileExportFailed'));
        } finally {
            setOperationBusy(false);
        }
    }

    install.onclick = () => {
        if (operationBusy) return;
        const modal = createElement('dialog', 'sem-installer');
        modal.setAttribute('aria-label', t('install'));
        const url = createElement('input', 'sem-url');
        url.type = 'url';
        url.maxLength = 500;
        url.autocomplete = 'off';
        url.placeholder = 'https://github.com/owner/extension';
        const branch = createElement('input', 'sem-branch');
        branch.placeholder = 'main';
        branch.maxLength = 180;
        const status = createElement('div', 'sem-install-status');
        status.setAttribute('role', 'status');
        const submit = createIconButton('fa-plus', t('install'), 'sem-install-submit');
        const cancel = createIconButton('fa-xmark', t('profileCancel'));
        const actions = createElement('div', 'sem-install-actions');
        actions.append(cancel, submit);
        modal.append(createElement('h3', '', t('install')));
        for (const [field, key] of [[url, 'repo'], [branch, 'branchInput']]) {
            const label = createElement('label', '', t(key));
            label.append(field);
            modal.append(label);
        }
        const scope = createElement('fieldset', 'sem-install-scope');
        if (isAdmin()) {
            scope.append(createElement('legend', '', t('installScope')));
            for (const [value, key] of [['local', 'installMine'], ['global', 'installAll']]) {
                const option = createElement('label');
                const radio = createElement('input');
                radio.type = 'radio';
                radio.name = 'sem-install-target';
                radio.value = value;
                radio.checked = value === 'local';
                option.append(radio, createElement('span', '', t(key)));
                scope.append(option);
            }
            modal.append(scope);
        }
        modal.append(createElement('p', '', t('trust')), status, actions);
        function validate() {
            const raw = url.value.trim();
            const clean = sanitizeRepositoryUrl(raw);
            const match = clean && !/[?#@\\\s]/.test(raw) &&
                clean.match(/^https:\/\/([\w.-]+)\/([\w.-]+(?:\/[\w.-]+)+)\/?$/i);
            const repo = match && match[2].replace(/\.git$/i, '');
            const id = repo && repo.split('/').pop();
            const valid = id && /^[\w][\w.-]*$/.test(id) &&
                (match[1].toLowerCase() !== 'github.com' || repo.split('/').length === 2);
            const duplicate = valid && (findExtension('third-party/' + id) ||
                externalBlocks.some(b => normalizeExtensionName(b.dataset.name).toLowerCase() === id.toLowerCase()));
            submit.disabled = !valid || Boolean(duplicate);
            setText(status, !raw ? '' : !valid ? t('invalidRepo') : duplicate ? t('duplicate') : match[1] + ' / ' + repo);
            return submit.disabled ? null : clean.replace(/\/$/, '');
        }
        url.oninput = validate;
        validate();
        cancel.onclick = () => modal.close();
        modal.oncancel = event => { if (operationBusy) event.preventDefault(); };
        modal.onclose = () => modal.remove();
        submit.onclick = async () => {
            if (operationBusy) return;
            const source = validate();
            if (!source) return;
            const forAll = Boolean(scope.querySelector('input[value="global"]:checked'));
            if (forAll && !isAdmin()) {
                setText(status, t('installRestricted'));
                return;
            }
            setOperationBusy(true);
            scope.disabled = submit.disabled = cancel.disabled = branch.disabled = url.disabled = true;
            setText(status, t('working'));
            let success = false;
            try {
                success = await installExtension(source, forAll, branch.value.trim());
            } catch {
                success = false;
            } finally {
                setOperationBusy(false);
                cancel.disabled = false;
            }
            if (!success) {
                scope.disabled = submit.disabled = branch.disabled = url.disabled = false;
                setText(status, t('failed'));
                return;
            }
            if (selectionMode) setSelectionMode(false);
            search.value = '';
            changeFilter('external');
            const folder = source.split('/').pop().replace(/\.git$/i, '').toLowerCase();
            const added = externalBlocks.find(b => !b.hidden && normalizeExtensionName(b.dataset.name).toLowerCase() === folder);
            if (added) {
                modal.close();
                added.scrollIntoView({ block: 'nearest' });
                return;
            }
            setText(status, t('done'));
            setButtonText(submit, t('refresh'));
            submit.disabled = false;
            submit.onclick = () => location.reload();
        };
        root.append(modal);
        modal.showModal();
        url.focus();
    };

    importButton.addEventListener('click', () => {
        if (operationBusy) return;
        profileInput.value = '';
        profileInput.click();
    });

    profileInput.addEventListener('change', async () => {
        if (operationBusy) return;
        const file = profileInput.files?.[0];
        if (!file) return;
        if (file.size > MAX_PROFILE_BYTES) {
            globalThis.toastr?.error?.(t('profileTooLarge'));
            return;
        }

        setOperationBusy(true);
        let extensions;
        try {
            extensions = parseProfile(await file.text());
            // Show the actual destination before the user approves an imported profile.
            if (!isAdmin()) {
                for (const item of extensions) {
                    if (item.global && !findExtension('third-party/' + item.id)) item.global = false;
                }
            }
        } catch (error) {
            globalThis.toastr?.error?.(error instanceof Error ? error.message : t('profileInvalid'));
            setOperationBusy(false);
            importButton.focus();
            return;
        }

        let reloadAfterImport = false;
        try {
            const selected = await showImportPreview(dialog || root, extensions);
            if (!selected?.length) return;

            let installed = 0;
            let configured = 0;
            let failed = 0;

            for (let index = 0; index < selected.length; index += 1) {
                const item = selected[index];
                setButtonText(importButton, t('profileImporting', { current: index + 1, total: selected.length }));

                try {
                    let current = findExtension('third-party/' + item.id);
                    if (!current) {
                        if (!item.repository) throw new Error('Missing repository URL');
                        const success = await installExtension(item.repository, item.global, item.branch);
                        if (!success) throw new Error('Native extension installation was cancelled or failed');
                        installed += 1;
                        current = findExtension('third-party/' + item.id);
                    }

                    if (!current) throw new Error('Extension not found after install');
                    const extensionName = current.name;
                    const currentlyEnabled = current?.enabled ?? true;
                    if (item.enabled !== currentlyEnabled) {
                        if (item.enabled) {
                            await enableExtension(extensionName, false);
                        } else {
                            await disableExtension(extensionName, false);
                        }
                        configured += 1;
                    }
                } catch {
                    failed += 1;
                }
            }

            if (failed > 0) {
                globalThis.toastr?.warning?.(t('profileImportPartial', { failed }));
            } else {
                globalThis.toastr?.success?.(t('profileImported', { installed, configured }));
            }

            if (installed > 0 || configured > 0) {
                reloadAfterImport = true;
                window.setTimeout(() => location.reload(), 1600);
            }
        } finally {
            setButtonText(importButton, t('importProfile'));
            if (!reloadAfterImport) {
                setOperationBusy(false);
                importButton.focus();
            }
        }
    });

    const authorCards = new WeakMap();
    const stateObserver = new MutationObserver(records => {
        let changed = false;
        for (const { target } of records) {
            const card = authorCards.get(target);
            if (card) {
                card.text = searchIndex(card.block);
                changed ||= Boolean(search.value);
                continue;
            }
            changed = true;
            if (target.matches('.extension_toggle input')) refreshBlockState(target.closest('.sem-card'));
        }
        if (changed) scheduleFilter();
    });
    function watchCard(card) {
        const { update, toggle } = card;
        // Tavern appends the author after its asynchronous update check.
        const author = card.block.querySelector('.extension_author');
        if (author) {
            authorCards.set(author, card);
            stateObserver.observe(author, { childList: true });
        }
        if (update) stateObserver.observe(update, { attributeFilter: ['class', 'hidden'] });
        if (toggle) stateObserver.observe(toggle, { attributeFilter: ['class', 'disabled', 'checked'] });
    }
    cards.forEach(watchCard);
    const rowsObserver = new MutationObserver(records => {
        if (!records.some(record => [...record.addedNodes, ...record.removedNodes]
            .some(node => node.matches?.('.extension_block')))) return;
        // Вариант сортировки на месте уже сохраняет активный фильтр.
        if (root.isConnected && sortRestore && sortButton?.isConnected) clearSortRestore();
        if (openCard && !root.contains(openCard)) closeActions();
        for (const list of [externalBlocks, cards, selectable]) list.length = 0;
        stateObserver.disconnect();
        for (const block of root.querySelectorAll('.extension_block')) {
            const thirdParty = externalContainer.contains(block);
            if (!thirdParty && !builtInContainer.contains(block)) continue;
            if (thirdParty) externalBlocks.push(block);
            if (!block.classList.contains('sem-card')) decorateBlock(block, thirdParty);
            const card = indexCard(block);
            cards.push(card);
            if (card.check && !card.check.disabled) selectable.push(card);
            watchCard(card);
        }
        editor?.refresh();
        renderGroupNav();
        scheduleFilter();
    });
    for (const container of [externalContainer, builtInContainer]) rowsObserver.observe(container, { childList: true });
    // The popup can be reopened. Both observers only reference its own subtree.

    if (sortRestore) {
        const saved = sortRestore;
        clearSortRestore();
        search.value = saved.query;
        const group = groups.find(item => item.id === saved.groupId);
        changeFilter(saved.filter === 'group' && !group ? 'all' : saved.filter, group ?? null);
        if (saved.selectionMode) {
            for (const card of selectable) card.check.checked = saved.checked.has(card.id);
            setSelectionMode(true);
        }
    } else applyFilters(true);
    updateSelection();
}

function scanForManagers(node = document) {
    if (node instanceof Element) {
        const manager = node.closest(ROOT_SELECTOR);
        if (manager) enhanceManager(manager);
    }
    node.querySelectorAll?.(ROOT_SELECTOR).forEach(enhanceManager);
}

function init() {
    scanForManagers();
    const pendingScanRoots = new Set();
    let scanQueued = false;
    const queueManagerScan = node => {
        if (!(node instanceof Element)) return;
        const containingManager = node.closest(ROOT_SELECTOR);
        if (containingManager?.dataset.semEnhanced === 'true') return;
        if (!containingManager && node.children.length === 0) return;

        pendingScanRoots.add(containingManager || node);

        if (scanQueued) return;
        scanQueued = true;
        requestAnimationFrame(() => {
            scanQueued = false;
            for (const root of pendingScanRoots) {
                if (!root.isConnected) continue;
                let ancestor = root.parentElement;
                while (ancestor && !pendingScanRoots.has(ancestor)) ancestor = ancestor.parentElement;
                if (!ancestor) scanForManagers(root);
            }
            pendingScanRoots.clear();
        });
    };

    const observer = new MutationObserver(mutations => {
        for (const mutation of mutations) {
            if (!mutation.addedNodes.length || mutation.target.closest?.('#chat, .sem-root, #send_form')) continue;
            mutation.addedNodes.forEach(queueManagerScan);
        }
    });
    observer.observe(document.body, { childList: true, subtree: true });

    const nativeButton = document.querySelector('#extensions_details');
    nativeButton?.addEventListener('click', clearSortRestore, true);
    nativeButton?.classList.add('sem-manager-entry');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
    init();
}
