import type { Cancha, Deporte } from "./types";

export const DEPORTES: Record<Deporte, string> = {
  futbol: "Fútbol",
  padel: "Pádel",
  tenis: "Tenis",
  voley: "Vóley",
  basquet: "Básquet",
};

export const CANCHAS: Cancha[] = [
  {
    id: "futbol-miraflores",
    nombre: "La Bombonera de Miraflores",
    deporte: "futbol",
    distrito: "Miraflores",
    direccion: "Av. Reducto 1240, Miraflores",
    precioHora: 120,
    capacidad: "6 vs 6",
    techada: false,
    imagen: "/images/canchas/futbol-miraflores.jpg",
    descripcion:
      "Grass sintético de última generación, iluminación LED y camerinos con duchas. Ideal para la pichanga de los jueves.",
    apertura: 8,
    cierre: 23,
    rating: 4.8,
  },
  {
    id: "futbol7-losolivos",
    nombre: "Complejo Norte Fútbol 7",
    deporte: "futbol",
    distrito: "Los Olivos",
    direccion: "Av. Carlos Izaguirre 455, Los Olivos",
    precioHora: 150,
    capacidad: "7 vs 7",
    techada: false,
    imagen: "/images/canchas/futbol7-losolivos.jpg",
    descripcion:
      "Cancha amplia de fútbol 7 con tribuna, cafetería y estacionamiento propio. Perfecta para campeonatos de empresa.",
    apertura: 7,
    cierre: 23,
    rating: 4.6,
  },
  {
    id: "padel-surco",
    nombre: "Pádel Club Surco",
    deporte: "padel",
    distrito: "Santiago de Surco",
    direccion: "Av. Primavera 2050, Surco",
    precioHora: 90,
    capacidad: "2 vs 2",
    techada: true,
    imagen: "/images/canchas/padel-surco.jpg",
    descripcion:
      "Cancha panorámica de cristal, techada y con alquiler de paletas. Clases para principiantes los fines de semana.",
    apertura: 7,
    cierre: 22,
    rating: 4.9,
  },
  {
    id: "tenis-lamolina",
    nombre: "Club de Tenis La Molina",
    deporte: "tenis",
    distrito: "La Molina",
    direccion: "Av. La Molina 3300, La Molina",
    precioHora: 70,
    capacidad: "1 vs 1 / 2 vs 2",
    techada: false,
    imagen: "/images/canchas/tenis-lamolina.jpg",
    descripcion: "Cancha de arcilla con mantenimiento diario. Préstamo de raquetas y bolas incluido.",
    apertura: 6,
    cierre: 21,
    rating: 4.7,
  },
  {
    id: "voley-sanborja",
    nombre: "Coliseo San Borja Vóley",
    deporte: "voley",
    distrito: "San Borja",
    direccion: "Av. San Luis 1980, San Borja",
    precioHora: 80,
    capacidad: "6 vs 6",
    techada: true,
    imagen: "/images/canchas/voley-sanborja.jpg",
    descripcion: "Piso de parquet profesional, red reglamentaria y graderías. El favorito de los equipos interdistritales.",
    apertura: 8,
    cierre: 22,
    rating: 4.5,
  },
  {
    id: "basquet-sanmiguel",
    nombre: "Cancha Libre San Miguel",
    deporte: "basquet",
    distrito: "San Miguel",
    direccion: "Av. La Marina 2100, San Miguel",
    precioHora: 60,
    capacidad: "5 vs 5",
    techada: true,
    imagen: "/images/canchas/basquet-sanmiguel.jpg",
    descripcion: "Tableros de acrílico, iluminación completa y marcador electrónico. Se alquila por media cancha o completa.",
    apertura: 9,
    cierre: 23,
    rating: 4.4,
  },
];

export function getCanchas(): Cancha[] {
  return CANCHAS;
}

export function getCancha(id: string): Cancha | undefined {
  return CANCHAS.find((c) => c.id === id);
}
