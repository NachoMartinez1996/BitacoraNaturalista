import { exportCollection } from "../../../utility/collectionExport";

const observation = {
  uuidString: "abc",
  date: new Date( "2026-12-20T15:00:00Z" ),
  latitude: -32.95,
  longitude: -60.66,
  taxon: {
    id: 12,
    name: "Taxon test",
    preferredCommonName: "=HYPERLINK(\"test\")",
    iconicTaxonId: 1,
    ancestorIds: [1, 3],
  },
};

describe( "collection export", () => {
  it( "escapes CSV fields and protects spreadsheet cells", () => {
    const { content } = exportCollection( [observation], "csv", true );
    expect( content ).toContain( "\uFEFF" );
    expect( content ).toContain( "\"'=HYPERLINK" );
    expect( content ).toContain( "\"\"test\"\"" );
    expect( content ).toContain( "-32.95" );
  } );
  it( "omits coordinates by default and retains taxon data in JSON", () => {
    const { content } = exportCollection( [observation], "json" );
    expect( content ).toContain( "\"latitude\": null" );
    expect( content ).toContain( "Taxon test" );
    expect( content ).not.toContain( "-32.95" );
  } );
  it( "uses longitude before latitude in GeoJSON and preserves missing geometry", () => {
    const { content } = exportCollection( [observation, { ...observation, latitude: null }], "geojson", true );
    expect( content ).toContain( "-60.66,\n          -32.95" );
    expect( content ).toContain( "\"geometry\": null" );
  } );
  it( "escapes HTML and retains unknown taxa", () => {
    const { content } = exportCollection( [
      { ...observation, taxon: { ...observation.taxon, preferredCommonName: "<script>" } },
      { ...observation, taxon: null },
    ], "html" );
    expect( content ).toContain( "&lt;script&gt;" );
    expect( content ).not.toContain( "<script>" );
    expect( content ).toContain( "Sin identificar" );
  } );
} );
