import type { Metadata } from "next";
import Navbar from "../components/Navbar";
import FaqClient from "./FaqClient";

export const metadata: Metadata = {
  title: "Preguntas Frecuentes - LUXORA Global Import",
  description:
    "Encuentra respuestas inmediatas a las dudas más comunes sobre compras, envíos, métodos de pago, devoluciones y garantías en LUXORA Global Import.",
};

export default function PreguntasFrecuentesPage() {
  return (
    <>
      <Navbar />
      <FaqClient />
    </>
  );
}
