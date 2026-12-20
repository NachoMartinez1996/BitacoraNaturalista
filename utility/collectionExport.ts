export interface CollectionObservation {
  uuidString: string | null;
  date: Date | null;
  latitude: number | null;
  longitude: number | null;
  taxon: {
    id: number;
    name: string;
    preferredCommonName: string | null;
    iconicTaxonId: number;
    ancestorIds: Iterable<number>;
  } | null;
}

export type CollectionFormat = "csv" | "json" | "geojson" | "html";

const scalar = ( value: string | number | null ) => {
  let text = String( value ?? "" );
  // Protect text cells from spreadsheet formula injection; numeric coordinates stay numeric.
  if ( typeof value === "string" && /^[\s]*[=+@-]/.test( text ) ) {
    text = "\u0027" + text;
  }
  return "\"" + text.replace( /"/g, "\"\"" ) + "\"";
};

const escapeHtml = ( value: string ) => value.replace( /[&<>"']/g, char => (
  ( { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "\u0027": "&#39;" } as Record<string, string> )[char] || char
) );

export const exportCollection = (
  observations: CollectionObservation[],
  format: CollectionFormat,
  includeLocation = false,
  now = new Date()
) => {
  const rows = observations.map( observation => {
    const { taxon, latitude, longitude, date } = observation;
    const hasLocation = includeLocation
      && typeof latitude === "number" && Number.isFinite( latitude ) && Math.abs( latitude ) <= 90
      && typeof longitude === "number" && Number.isFinite( longitude ) && Math.abs( longitude ) <= 180
      && !( latitude === 0 && longitude === 0 );
    return {
      id: observation.uuidString,
      taxonId: taxon?.id ?? null,
      scientificName: taxon?.name ?? "",
      commonName: taxon?.preferredCommonName ?? "",
      observedAt: date && Number.isFinite( date.getTime() ) ? date.toISOString() : null,
      iconicTaxonId: taxon?.iconicTaxonId ?? null,
      ancestorIds: Array.from( taxon?.ancestorIds ?? [] ),
      latitude: hasLocation ? latitude : null,
      longitude: hasLocation ? longitude : null,
    };
  } );
  const name = `bitacora-naturalista-${now.toISOString().replace( /[:.]/g, "-" )}`;
  if ( format === "json" ) {
    return {
      filename: name + ".json",
      mime: "application/json",
      content: JSON.stringify( {
        schemaVersion: 1,
        exportedAt: now.toISOString(),
        collectionType: "first-observation-per-species",
        includesLocation: includeLocation,
        observations: rows,
      }, null, 2 ),
    };
  }
  if ( format === "geojson" ) {
    return {
      filename: name + ".geojson",
      mime: "application/geo+json",
      content: JSON.stringify( {
        type: "FeatureCollection",
        features: rows.map( ( { latitude, longitude, ...properties } ) => ( {
          type: "Feature",
          geometry: latitude !== null && longitude !== null
            ? { type: "Point", coordinates: [longitude, latitude] }
            : null,
          properties,
        } ) ),
      }, null, 2 ),
    };
  }
  if ( format === "html" ) {
    const cards = rows.map( row => `<article><h2>${escapeHtml( row.commonName || row.scientificName || "Sin identificar" )}</h2>
<p class="scientific">${escapeHtml( row.scientificName )}</p>
<dl><dt>Identificador taxonómico</dt><dd>${row.taxonId ?? "—"}</dd>
<dt>Fecha (UTC)</dt><dd>${escapeHtml( row.observedAt || "—" )}</dd>
${row.latitude !== null && row.longitude !== null ? `<dt>Coordenadas</dt><dd>${row.latitude}, ${row.longitude}</dd>` : ""}
</dl><p class="notes">Notas: _______________________________________</p></article>` ).join( "\n" );
    return {
      filename: name + ".html",
      mime: "text/html",
      content: `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Bitácora Naturalista · Fichas</title>
<style>body{font:16px system-ui;color:#203c30;margin:12mm}article{border:1px solid #819583;padding:12mm 8mm 9mm 15mm;box-sizing:border-box;break-inside:avoid;margin-bottom:4mm;min-height:90mm}h2{margin:0;font-size:22px}.scientific{font-style:italic}dt{font-weight:bold}dd{margin:0 0 8px}.notes{margin-top:20px}@page{margin:8mm}@media print{body{margin:0}header{display:none}article{break-inside:avoid}}</style>
<header><h1>Bitácora Naturalista</h1><p>${rows.length} fichas sin fotografías. Podés imprimir o guardar como PDF desde tu navegador.</p></header>${cards}</html>`,
    };
  }
  const columns = ["id", "taxonId", "scientificName", "commonName", "observedAt", "iconicTaxonId", "ancestorIds", "latitude", "longitude"];
  const lines = rows.map( row => [
    row.id, row.taxonId, row.scientificName, row.commonName, row.observedAt,
    row.iconicTaxonId, row.ancestorIds.join( "|" ), row.latitude, row.longitude,
  ].map( scalar ).join( "," ) );
  return {
    filename: name + ".csv",
    mime: "text/csv",
    content: "\uFEFF" + [columns.join( "," ), ...lines].join( "\r\n" ) + "\r\n",
  };
};
