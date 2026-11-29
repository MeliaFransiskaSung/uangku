"use client";

import "leaflet/dist/leaflet.css";
import { useEffect } from "react";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { Warung } from "@/types";
import { formatRupiah } from "@/lib/format";

interface WarungMapProps {
  warungList: Warung[];
  selectedWarung: Warung | null;
  onSelectWarung: (w: Warung) => void;
}

const createPinIcon = (active: boolean) =>
  L.divIcon({
    className: "uangku-map-pin",
    html: `<div style="
      width:${active ? 36 : 30}px;
      height:${active ? 36 : 30}px;
      border-radius:9999px;
      background:${active ? "#EF4444" : "#22C55E"};
      border:3px solid #ffffff;
      box-shadow:0 4px 12px rgba(0,0,0,0.22);
      display:flex;
      align-items:center;
      justify-content:center;
      color:#ffffff;
      font-weight:800;
      font-size:13px;
    ">🍽</div>`,
    iconSize: [active ? 36 : 30, active ? 36 : 30],
    iconAnchor: [active ? 18 : 15, active ? 18 : 15],
  });

function MapFlyController({ target }: { target: Warung | null }) {
  const map = useMap();

  useEffect(() => {
    if (target) {
      map.flyTo([target.latitude, target.longitude], 15, {
        duration: 0.6,
      });
    }
  }, [map, target]);

  return null;
}

export default function WarungMap({
  warungList,
  selectedWarung,
  onSelectWarung,
}: WarungMapProps) {
  const center: [number, number] = selectedWarung
    ? [selectedWarung.latitude, selectedWarung.longitude]
    : [-7.772, 110.378]; // Pusat Yogyakarta (sekitar UGM / Pogung / Gejayan)

  return (
    <div className="w-full h-64 rounded-2xl overflow-hidden border border-gray-200 shadow-sm relative">
      <MapContainer
        center={center}
        zoom={14}
        scrollWheelZoom={false}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapFlyController target={selectedWarung} />
        {warungList.map((w) => {
          const isSelected = selectedWarung?.id === w.id;
          return (
            <Marker
              key={w.id}
              position={[w.latitude, w.longitude]}
              icon={createPinIcon(isSelected)}
              eventHandlers={{
                click: () => onSelectWarung(w),
              }}
            >
              <Popup>
                <div className="min-w-[150px] space-y-1">
                  <p className="font-bold text-gray-900 text-sm leading-tight">
                    {w.nama_warung}
                  </p>
                  <p className="text-xs text-gray-500">
                    {w.kategori_tempat} · {w.jarak}
                  </p>
                  <p className="text-xs font-bold text-green-600">
                    Mulai {formatRupiah(w.harga_mulai)}
                  </p>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
