/**
 * "Ink & Lamplight" icon set (docs/design/premium/STYLE_GUIDE.md §5): the
 * masters from docs/design/premium/mocks/icons.js. 24 px grid, round caps,
 * currentColor line plus one accent shape (class "a": amber, teal when found).
 * Directional icons mirror in RTL via the "flip" class.
 */
import type { CSSProperties } from 'react';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const I: Record<string, string> = {
    /* ---- navigation & system ---- */
    back: '<path d="M15 5l-7 7 7 7"/>',
    next: '<path d="M9 5l7 7-7 7"/>',
    close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    skip: '<path d="M5 6.5l5.5 5.5L5 17.5M11.5 6.5L17 12l-5.5 5.5"/><path d="M20 6.5v11"/>',
    play: '<path d="M8 5.8v12.4a.8.8 0 0 0 1.2.7l9.6-6.2a.8.8 0 0 0 0-1.4L9.2 5.1A.8.8 0 0 0 8 5.8z"/>',
    pause: '<path d="M8.5 5.5v13M15.5 5.5v13"/>',
    replay: '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/>',
    settings: '<path d="M4 7h8.5M17.5 7H20M4 17h2.5M11.5 17H20"/><circle cx="15" cy="7" r="2.5"/><circle class="a" cx="9" cy="17" r="2.5"/>',
    sound: '<path d="M4 9.5h3.3L12 5.8v12.4l-4.7-3.7H4z"/><path d="M15.5 9.2a4 4 0 0 1 0 5.6M18.2 6.6a7.6 7.6 0 0 1 0 10.8"/>',
    mute: '<path d="M4 9.5h3.3L12 5.8v12.4l-4.7-3.7H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
    haptic: '<rect x="8" y="3.5" width="8" height="17" rx="2"/><path d="M4.5 9v6M19.5 9v6M2 10.5v3M22 10.5v3"/><circle class="a" cx="12" cy="17.2" r="1"/>',
    language: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.6 2.4 3.8 5.2 3.8 8.5s-1.2 6.1-3.8 8.5c-2.6-2.4-3.8-5.2-3.8-8.5s1.2-6.1 3.8-8.5z"/>',
    access: '<circle cx="12" cy="12" r="8.5"/><circle class="a" cx="12" cy="7.6" r="1.5"/><path d="M7.5 10.2l4.5 1 4.5-1M12 11.2v3M9.6 18l2.4-3.8 2.4 3.8"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle class="a" cx="12" cy="7.8" r="1.2"/>',
    lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/><circle class="a" cx="12" cy="15.5" r="1.5"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    /* ---- economy & meta ---- */
    xp: '<path class="a" d="M12 3.5l2 6.4 6.5 2.1-6.5 2.1-2 6.4-2-6.4L3.5 12l6.5-2.1z"/><path d="M12 3.5l2 6.4 6.5 2.1-6.5 2.1-2 6.4-2-6.4L3.5 12l6.5-2.1z"/>',
    note: '<rect x="3.5" y="6" width="17" height="12.5" rx="2"/><path d="M3.8 7l8.2 6 8.2-6"/><path class="a" d="M17.6 2.6c.9-.9 2.4-.2 2.2 1.1-.2 1.1-1.9 2.3-2.2 2.5-.3-.2-2-1.4-2.2-2.5-.2-1.3 1.3-2 2.2-1.1z"/>',
    toolkit: '<rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="M9 8V6.2c0-.9.7-1.7 1.7-1.7h2.6c1 0 1.7.8 1.7 1.7V8M3 13h18"/><rect class="a" x="10.3" y="11.3" width="3.4" height="3.4" rx=".8"/>',
    notebook: '<path d="M6 3.5h11a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H6z"/><path d="M6 3.5v17M4 7.5h3.5M4 12h3.5M4 16.5h3.5"/><path class="a" d="M13 3.5h3.5v7l-1.75-1.4L13 10.5z"/>',
    map: '<path d="M3.5 6.5l5.5-2 6 2 5.5-2v13l-5.5 2-6-2-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/><circle class="a" cx="17.8" cy="10" r="1.6"/>',
    community: '<path d="M4 5.5h10a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H9l-3.5 3v-3H4A1.5 1.5 0 0 1 2.5 12V7A1.5 1.5 0 0 1 4 5.5z"/><path d="M18 9h2a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 20 17h-1v3l-3.5-3H11"/><circle class="a" cx="9" cy="9.5" r="1.2"/>',
    store: '<path d="M4 9.5V20h16V9.5"/><path d="M3 9.5l1.6-5h14.8l1.6 5c0 1.4-1.2 2.4-2.5 2.4s-2.5-1-2.5-2.4c0 1.4-1.2 2.4-2.5 2.4h-1c-1.3 0-2.5-1-2.5-2.4 0 1.4-1.2 2.4-2.5 2.4S3 10.9 3 9.5z"/><path class="a" d="M10 20v-4.5a2 2 0 0 1 4 0V20z"/>',
    pass: '<path d="M3.5 7a1.5 1.5 0 0 1 1.5-1.5h14A1.5 1.5 0 0 1 20.5 7v2.5a2.5 2.5 0 0 0 0 5V17a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 17v-2.5a2.5 2.5 0 0 0 0-5z"/><path d="M15 5.5v2M15 10.5v3M15 16.5v2"/><path class="a" d="M9 8.6l.9 2.1 2.2.2-1.7 1.5.5 2.2L9 13.4l-1.9 1.2.5-2.2-1.7-1.5 2.2-.2z"/>',
    certificate: '<circle cx="12" cy="9.5" r="5.5"/><path d="M8.6 13.8L7 21l5-2.5 5 2.5-1.6-7.2"/><circle class="a" cx="12" cy="9.5" r="2.2"/>',
    bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/><circle class="a" cx="17.5" cy="5.5" r="2"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/><circle class="a" cx="12" cy="12" r="1.3"/>',
    /* ---- investigation ---- */
    look: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3.3"/><circle class="a" cx="12" cy="12" r="1.4"/>',
    evidence: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/><path class="a" d="M8 8.2a3.4 3.4 0 0 1 2.5-1.1v1.6A1.8 1.8 0 0 0 9.2 9.3z"/>',
    student: '<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20c.8-4 3.8-6.2 7.5-6.2s6.7 2.2 7.5 6.2"/><path class="a" d="M10.5 15.8h3l-1.5 2.4z"/>',
    speech: '<path d="M5 4.5h14A1.5 1.5 0 0 1 20.5 6v9a1.5 1.5 0 0 1-1.5 1.5h-8l-4.5 3.5v-3.5H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5z"/><circle class="a" cx="8.5" cy="10.5" r="1.1"/><circle cx="12" cy="10.5" r=".4"/><circle cx="15.5" cy="10.5" r=".4"/>',
    thought: '<path d="M7 15.5a4 4 0 0 1-.6-7.9 5 5 0 0 1 9.4-1.4A4.2 4.2 0 0 1 17.5 15.5z"/><circle cx="7" cy="18.8" r="1.3"/><circle class="a" cx="4.3" cy="21" r=".9"/>',
    tablet: '<rect x="4.5" y="3" width="15" height="18" rx="2.5"/><path d="M8 7.5h8M8 11h8M8 14.5h4.5"/><circle class="a" cx="12" cy="18.3" r="1"/>',
    desk: '<path d="M2.5 9.5h19M4.5 9.5V20M19.5 9.5V20M4.5 14h7.5"/><path class="a" d="M7 6.5l3-2.5 3.5 2.5z"/>',
    page: '<path d="M6 3.5h8.5l4 4V20a.5.5 0 0 1-.5.5H6a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z"/><path d="M14.5 3.5v4h4M8.5 12h7M8.5 15.5h5"/><circle class="a" cx="9" cy="8" r="1.2"/>',
    gaze: '<path d="M2.5 12S6 6.5 11 6.5c2.5 0 4.6 1.4 6 2.8M2.5 12S6 17.5 11 17.5"/><circle cx="11" cy="12" r="2.8"/><path d="M16 15.5h5.5M19 13l2.5 2.5L19 18"/>',
    board: '<rect x="2.5" y="4" width="19" height="12" rx="1.5"/><path d="M12 16v4M8 20.5h8"/><path class="a" d="M6.5 12.5l3-3 2.5 2 4-4.5 1.5 1.5"/>',
    laptop: '<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M2.5 18.5h19l-1.2-3.5H3.7z"/><circle class="a" cx="12" cy="10" r="1.6"/>',
    books: '<path d="M3.5 20.5h17M5 20.5V6h3v14.5M8 20.5V4h3.5v16.5M14.2 8.6l3-.8 3.4 12.6-3 .8z"/><rect class="a" x="8.8" y="7" width="1.9" height="3" rx=".5"/>',
    window: '<rect x="4.5" y="3.5" width="15" height="17" rx="1.5"/><path d="M12 3.5v17M4.5 12h15"/><circle class="a" cx="16" cy="7.5" r="1.6"/>',
    beaker: '<path d="M8.5 3.5h7M9.5 3.5v6L4.8 18.3A1.5 1.5 0 0 0 6.1 20.5h11.8a1.5 1.5 0 0 0 1.3-2.2L14.5 9.5v-6"/><path class="a" d="M7 14.5h10l1.7 3.8a1 1 0 0 1-.9 1.4H6.2a1 1 0 0 1-.9-1.4z"/>',
    scale: '<path d="M12 4v15M6 19.5h12M4 8h16"/><path d="M4 8l-2 5a2.5 2.5 0 0 0 4 0zM20 8l-2 5a2.5 2.5 0 0 0 4 0z"/><circle class="a" cx="12" cy="4" r="1.5"/>',
    /* ---- NCLE tools (13) ---- */
    'present-mode': '<rect x="2.5" y="4" width="19" height="12" rx="1.5"/><path d="M12 16v4.5M8.5 20.5h7"/><path class="a" d="M10.3 7.6v4.8l4-2.4z"/>',
    gamification: '<path d="M7.5 4h9v5a4.5 4.5 0 0 1-9 0z"/><path d="M7.5 6H4.5v1.5A3 3 0 0 0 7.8 10.5M16.5 6h3v1.5a3 3 0 0 1-3.3 3M12 13.5v3.5M8.5 20.5h7l-1-3.5h-5z"/><circle class="a" cx="12" cy="8" r="1.5"/>',
    'need-help': '<path d="M8.5 12V5.5a1.5 1.5 0 0 1 3 0V11M11.5 10V4a1.5 1.5 0 0 1 3 0v7M14.5 10.5V6a1.5 1.5 0 0 1 3 0v8.5a6 6 0 0 1-6 6h-.6a5.5 5.5 0 0 1-4.6-2.5L3.6 14a1.5 1.5 0 0 1 2.4-1.8l2.5 2.3"/><circle class="a" cx="20" cy="3.8" r="1.4"/>',
    'see-why': '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3l5.2 5.2"/><path d="M8.6 8.9a2 2 0 1 1 2.7 1.9c-.5.2-.8.6-.8 1.1v.4"/><circle class="a" cx="10.5" cy="14.2" r="1.05"/>',
    'ai-helper': '<path d="M5 5.5h14A1.5 1.5 0 0 1 20.5 7v8.5A1.5 1.5 0 0 1 19 17h-7l-4.5 3.5V17H5a1.5 1.5 0 0 1-1.5-1.5V7A1.5 1.5 0 0 1 5 5.5z"/><path class="a" d="M12 7.6l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z"/>',
    practice: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="5"/><circle class="a" cx="12" cy="12" r="1.8"/>',
    teams: '<circle cx="12" cy="7.5" r="2.8"/><circle cx="5.5" cy="10" r="2.2"/><circle cx="18.5" cy="10" r="2.2"/><path d="M7 19.5c.5-3.3 2.4-5.2 5-5.2s4.5 1.9 5 5.2M2 18.5c.3-2.2 1.6-3.6 3.5-3.6M22 18.5c-.3-2.2-1.6-3.6-3.5-3.6"/><circle class="a" cx="12" cy="7.5" r="1"/>',
    assign: '<rect x="5" y="4.5" width="14" height="16" rx="2"/><path d="M9 3.5h6v2.5H9zM8.5 11h3M8.5 15h3"/><path class="a" d="M13.5 13l2 2 3.5-4.5-1.1-.9-2.5 3.2-1-1z"/>',
    'class-progress': '<path d="M3.5 20.5h17"/><path d="M6 20.5V13M10.5 20.5V9.5M15 20.5V11.5"/><path class="a" d="M17.8 20.5V5.8a1.2 1.2 0 0 1 2.4 0v14.7z"/>',
    'exit-ticket': '<path d="M3.5 7a1.5 1.5 0 0 1 1.5-1.5h9.5V9a2 2 0 0 0 0 6v3.5H5A1.5 1.5 0 0 1 3.5 17z"/><path d="M14.5 12h7M18.5 9l3 3-3 3"/><circle class="a" cx="8.5" cy="12" r="1.6"/>',
    'show-my-learning': '<path d="M6 3.5h12a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1z"/><path d="M8.5 16h7M8.5 18.5h4"/><path class="a" d="M12 5.8l1.2 2.5 2.7.3-2 1.9.5 2.7-2.4-1.3-2.4 1.3.5-2.7-2-1.9 2.7-.3z"/>',
    'exam-prep': '<rect x="5" y="4.5" width="14" height="16" rx="2"/><path d="M9 3.5h6v2.5H9z"/><path d="M8.5 10.5l1.5 1.5 2.5-2.8M8.5 16l1.5 1.5 2.5-2.8M14.5 11h1.5M14.5 16.5h1.5"/><circle class="a" cx="16.8" cy="16.6" r="0"/>',
    pathways: '<path d="M12 21v-6.5c0-2.2-1.8-3.5-4-4.5M12 14.5c0-2.2 1.8-3.5 4-4.5"/><path d="M5 9.5l3 .5-.5-3M19 9.5l-3 .5.5-3"/><circle class="a" cx="12" cy="21" r="1.6"/>',
    /* ---- campus places (8) ---- */
    office: '<path d="M5 20.5V4.5a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v16M3 20.5h18"/><circle class="a" cx="15.5" cy="12.5" r="1.2"/><path d="M9 7.5h6"/>',
    library: '<path d="M12 6.5C10 5 7 4.5 3.5 5v14c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v14"/><path class="a" d="M15 5.2h2.4v4.3l-1.2-1-1.2 1z"/>',
    staffroom: '<path d="M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 11h1.5a2.5 2.5 0 0 1 0 5H16"/><path class="a" d="M8.5 3.5c-.8 1 .8 1.8 0 3h1.4c.8-1.2-.8-2 0-3zM12 3.5c-.8 1 .8 1.8 0 3h1.4c.8-1.2-.8-2 0-3z"/>',
    classroom: '<rect x="3" y="4" width="18" height="11" rx="1.5"/><path d="M7 19.5h10M9.5 15v4.5M14.5 15v4.5"/><path class="a" d="M6.5 11.5h5v1.3h-5z"/>',
    yard: '<path d="M12 21V11"/><path d="M12 11c-1.5-3-4.5-4-7.5-3.2 2 .5 3.5 1.7 4 3.2M12 11c1.5-3 4.5-4 7.5-3.2-2 .5-3.5 1.7-4 3.2M12 11c-.5-3.3-2.5-5.5-5.5-6.2M12 11c.5-3.3 2.5-5.5 5.5-6.2"/><path d="M5 21h14"/><circle class="a" cx="12" cy="11" r="1.3"/>',
    canteen: '<path d="M7 3.5v7a2 2 0 0 1-2 2v8M5 3.5v5M9 3.5v5M5 8.5h4"/><path d="M17.5 20.5V3.5c-2 1-3 3.5-3 7h3"/><circle class="a" cx="13" cy="17.5" r="0"/>',
    noticeboard: '<rect x="3" y="4.5" width="18" height="15" rx="1.5"/><path d="M6.5 8.5h4.5v5H6.5zM13.5 8.5H17v3h-3.5zM13.5 14h3.5"/><circle class="a" cx="8.7" cy="8.3" r="1.2"/>',
    /* ---- outcome tones, stages, event kinds ---- */
    good: '<circle cx="12" cy="12" r="8.5"/><path d="M8 12.3l2.8 2.8L16.2 9.5"/>',
    mixed: '<circle cx="12" cy="12" r="8.5"/><path class="a" d="M12 3.5a8.5 8.5 0 0 1 0 17z"/>',
    care: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/>',
    insight: '<path d="M9 17.5h6M9.8 20.5h4.4M8.5 14.5a6 6 0 1 1 7 0c-.6.5-1 1.2-1 2v1h-5v-1c0-.8-.4-1.5-1-2z"/><path class="a" d="M12 7.5l.8 2 2 .7-2 .8-.8 2-.8-2-2-.8 2-.7z"/>',
    launch: '<path d="M3 17.5h18M6 17.5a6 6 0 0 1 12 0"/><path d="M12 4v3M4.6 8.6l2 2M19.4 8.6l-2 2"/><circle class="a" cx="12" cy="17.5" r="2.2"/>',
    facilitate: '<circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/><circle class="a" cx="12" cy="12" r="1.2"/>',
    extend: '<path d="M4 20l6-6 3.5 3.5L20 11"/><path d="M15 11h5v5"/><circle class="a" cx="4" cy="20" r="1.6"/>',
    flag: '<path d="M5.5 21V4M5.5 4.5h12l-2.5 4 2.5 4h-12"/><circle class="a" cx="10.5" cy="8.5" r="1.4"/>',
    quiet: '<path d="M5 4.5h14A1.5 1.5 0 0 1 20.5 6v9a1.5 1.5 0 0 1-1.5 1.5h-8l-4.5 3.5v-3.5H5A1.5 1.5 0 0 1 3.5 15V6A1.5 1.5 0 0 1 5 4.5z"/><path d="M9 10.5h6" stroke-dasharray="1.5 2.5"/>',
    spark: '<path class="a" d="M12 3l1.8 5.6L19.5 10l-5.7 1.6L12 17.5l-1.8-5.9L4.5 10l5.7-1.4z"/><path d="M12 3l1.8 5.6L19.5 10l-5.7 1.6L12 17.5l-1.8-5.9L4.5 10l5.7-1.4zM18.5 17v4M16.5 19h4"/>',
    bolt: '<path d="M13.5 2.5L5 13.5h6l-1 8 8.5-11h-6z"/><circle class="a" cx="12" cy="12" r="0"/>',
    /* ---- ending badges ---- */
    'end-evidence': '<path d="M12 3l8 9-8 9-8-9z"/><path d="M8 12h7M12.5 9l3 3-3 3"/><circle class="a" cx="12" cy="3.6" r="1.4"/>',
    'end-opportunity': '<path d="M6 20.5V5a1.5 1.5 0 0 1 1.5-1.5h9A1.5 1.5 0 0 1 18 5v15.5M3.5 20.5h17"/><path class="a" d="M12 7v13.5L6 20.5V8.6z" opacity=".9"/>',
    'end-launch': '<path d="M3 17.5h18M6 17.5a6 6 0 0 1 12 0"/><path d="M12 3v4M4.2 7.7l2.4 2.2M19.8 7.7l-2.4 2.2M1.5 13h2.8M19.7 13h2.8"/><path class="a" d="M8.5 17.5a3.5 3.5 0 0 1 7 0z"/>',
    'end-puzzle': '<path d="M4 8h3.5a2 2 0 1 1 4 0H15v3.5a2 2 0 1 1 0 4V19H4z"/><path class="a" d="M17.5 4.5h3v3.2a1.6 1.6 0 1 0 0 3.1v1.7h-3"/>'
  };

export const ICONS = I;
const FLIP = new Set(['back', 'next', 'skip', 'extend', 'exit-ticket', 'gaze']);

export function Icon({ name, size = 20, className = '', style, title }: { name: string; size?: number; className?: string; style?: CSSProperties; title?: string }) {
  const body = I[name];
  if (!body) return null;
  return (
    <svg className={'pi' + (FLIP.has(name) ? ' pi--flip' : '') + (className ? ' ' + className : '')} width={size} height={size} viewBox="0 0 24 24"
      aria-hidden={title ? undefined : true} role={title ? 'img' : undefined} aria-label={title} focusable="false" style={style}
      dangerouslySetInnerHTML={{ __html: body }} />
  );
}
