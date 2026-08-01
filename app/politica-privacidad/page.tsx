import type { Metadata } from "next";
import Navbar from "../components/Navbar";
import PoliticaPrivacidadClient from "./PoliticaPrivacidadClient";

export const metadata: Metadata = {
  title: "Política de Privacidad - LUXORA Global Import",
  description:
    "Conoce cómo recopilamos, utilizamos, protegemos y conservamos tu información personal en LUXORA Global Import.",
};

export default function PoliticaPrivacidadPage() {
  return (
    <>
      <Navbar />
      <PoliticaPrivacidadClient />
    </>
  );
}
