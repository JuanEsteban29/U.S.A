import type { Metadata } from "next";
import Navbar from "../components/Navbar";
import ContactoClient from "./ContactoClient";

export const metadata: Metadata = {
  title: "Contáctanos - LUXORA Global Import",
  description:
    "Ponte en contacto con nuestro equipo comercial y de servicio al cliente. Teléfonos, dirección, correo y atención personalizada.",
};

export default function ContactoPage() {
  return (
    <>
      <Navbar />
      <ContactoClient />
    </>
  );
}
