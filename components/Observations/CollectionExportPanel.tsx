import React, { useRef, useState } from "react";
import { Alert, Modal, NativeModules, Platform, Pressable, ScrollView, Share, StyleSheet, Switch, Text, View } from "react-native";
import Realm from "realm";

import i18n from "../../i18n";
import realmConfig from "../../models";
import ObservationRealm from "../../models/ObservationRealm";
import type { CollectionFormat } from "../../utility/collectionExport";
import { exportCollection } from "../../utility/collectionExport";

interface ExportBridge {
  save: ( filename: string, mime: string, content: string ) => Promise<boolean>;
}

const CollectionExportPanel = () => {
  const [open, setOpen] = useState( false );
  const [location, setLocation] = useState( false );
  const [busy, setBusy] = useState( false );
  const pending = useRef( false );
  const es = i18n.locale.startsWith( "es" );
  const title = es ? "Exportar colección" : "Export collection";
  const labels: { format: CollectionFormat; title: string }[] = [
    { format: "csv", title: "CSV · Excel / Sheets" },
    { format: "json", title: "JSON · Datos / Data" },
    { format: "geojson", title: "GeoJSON · QGIS" },
    { format: "html", title: es ? "HTML · Fichas para imprimir" : "HTML · Printable cards" },
  ];

  const save = async ( format: CollectionFormat ) => {
    if ( pending.current ) { return; }
    pending.current = true;
    setBusy( true );
    try {
      const realm = await Realm.open( realmConfig );
      const observations = Array.from( realm.objects( ObservationRealm ) );
      if ( observations.length === 0 ) {
        Alert.alert( title, es ? "Tu colección todavía está vacía." : "Your collection is empty." );
        return;
      }
      const file = exportCollection( observations, format, location );
      const bridge = NativeModules.CollectionFileExport as ExportBridge | undefined;
      if ( Platform.OS === "android" && bridge ) {
        const saved = await bridge.save( file.filename, file.mime, file.content );
        if ( saved ) {
          Alert.alert( title, es ? "Archivo guardado." : "File saved." );
        }
      } else {
        await Share.share( { title: file.filename, message: file.content } );
      }
    } catch ( _error ) {
      Alert.alert( title, es ? "No se pudo exportar. Volvé a intentarlo." : "Export failed. Please try again." );
    } finally {
      pending.current = false;
      setBusy( false );
    }
  };

  const close = () => {
    if ( !busy ) { setOpen( false ); }
  };

  return (
    <>
      <Pressable accessibilityRole="button" onPress={() => { setLocation( false ); setOpen( true ); }} style={styles.launch}>
        <Text style={styles.launchText}>{title}</Text>
      </Pressable>
      <Modal visible={open} animationType="slide" onRequestClose={close}>
        <ScrollView contentContainerStyle={styles.page}>
          <Text style={styles.brand}>Bitácora Naturalista</Text>
          <Text accessibilityRole="header" style={styles.heading}>{title}</Text>
          <Text style={styles.body}>
            {es
              ? "Exportá toda tu colección, incluso si buscaste o filtraste especies. Los archivos incluyen datos, no fotos. Las fichas HTML se pueden imprimir desde un navegador."
              : "Export your entire collection, including when filtered. Files contain data, not photos. HTML cards can be printed from a browser."}
          </Text>
          <View style={styles.location}>
            <Text style={styles.label}>{es ? "Incluir coordenadas" : "Include coordinates"}</Text>
            <Switch accessibilityLabel={es ? "Incluir coordenadas" : "Include coordinates"} value={location} disabled={busy} onValueChange={setLocation} />
          </View>
          <Text style={styles.body}>
            {es ? "Desactivado por privacidad. GeoJSON necesita coordenadas para mostrar puntos en un plano." : "Off by default for privacy. GeoJSON needs coordinates to display map points."}
          </Text>
          {labels.map( item => (
            <Pressable key={item.format} accessibilityRole="button" accessibilityState={{ disabled: busy }} disabled={busy} style={styles.option} onPress={() => { save( item.format ); }}>
              <Text style={styles.optionText}>{item.title}</Text>
            </Pressable>
          ) )}
          {busy && <Text accessibilityLiveRegion="polite" style={styles.body}>{es ? "Exportando…" : "Exporting…"}</Text>}
          <Pressable accessibilityRole="button" accessibilityState={{ disabled: busy }} disabled={busy} onPress={close} style={styles.close}>
            <Text style={styles.optionText}>{es ? "Volver" : "Back"}</Text>
          </Pressable>
        </ScrollView>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create( {
  launch: { backgroundColor: "#244c3c", marginHorizontal: 16, marginTop: 10, padding: 12, borderRadius: 8 },
  launchText: { color: "#ffffff", textAlign: "center", fontSize: 16, fontWeight: "600" },
  page: { flexGrow: 1, backgroundColor: "#f7f3e8", padding: 24, paddingTop: 52, gap: 12 },
  brand: { fontSize: 14, color: "#385f47", fontWeight: "600" },
  heading: { fontSize: 28, color: "#20392e", fontWeight: "700" },
  body: { fontSize: 16, color: "#35453b", lineHeight: 23 },
  location: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 },
  label: { fontSize: 17, color: "#20392e", flex: 1 },
  option: { backgroundColor: "#244c3c", padding: 16, borderRadius: 8 },
  close: { backgroundColor: "#45564d", padding: 16, borderRadius: 8, marginTop: 12 },
  optionText: { color: "#ffffff", fontSize: 17, fontWeight: "600" },
} );

export default CollectionExportPanel;
