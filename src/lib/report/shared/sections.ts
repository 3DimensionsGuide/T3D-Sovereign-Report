/**
 * Where each section of the reports starts: the anchor a contents line links to, and the title it shows in a PDF
 * viewer's bookmarks sidebar. Section pages are referred to by name rather than by page number everywhere, because
 * a page that runs long pushes every later page along, and the bound Sovereign Report numbers pages differently
 * from the Base Report on its own.
 */

export const SECTION = {
  glance:         { id: 'glance',          bookmark: 'You, at a Glance' },
  arrival:        { id: 'arrival',         bookmark: 'Arrival' },
  coordinates:    { id: 'coordinates',     bookmark: 'Your Coordinates' },
  vehicle:        { id: 'vehicle',         bookmark: 'The Vehicle' },
  road:           { id: 'road',            bookmark: 'The Road' },
  stoplight:      { id: 'stoplight',       bookmark: 'The Stoplight' },
  sos:            { id: 'sos',             bookmark: 'The Sovereign Operating System' },
  bookTwo:        { id: 'book-two',        bookmark: 'Book Two · Beneath' },
  vehicleDeep:    { id: 'vehicle-deep',    bookmark: 'The Vehicle, Deepened' },
  roadDeep:       { id: 'road-deep',       bookmark: 'The Road, Deepened' },
  stoplightDeep:  { id: 'stoplight-deep',  bookmark: 'The Stoplight, Deepened' },
  integration:    { id: 'integration',     bookmark: 'The Integration' },
  navigationCard: { id: 'navigation-card', bookmark: 'Your Navigation Card' },
  leaveKeep:      { id: 'leave-keep',      bookmark: 'Leave and Keep' },
  dataNotes:      { id: 'data-notes',      bookmark: 'Data, Scope & Reference Notes' },
  closingLetter:  { id: 'closing-letter',  bookmark: 'A Closing Letter' },
} as const;

export type SectionKey = keyof typeof SECTION;
