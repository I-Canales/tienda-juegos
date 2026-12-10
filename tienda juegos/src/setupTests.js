import "@testing-library/jest-dom";
import { TextDecoder, TextEncoder } from "util";

// react-router 7 usa TextEncoder, que el jsdom de react-scripts no trae.
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

// react-router-dom 7 importa "react-router/dom", ruta que el Jest de react-scripts no sabe resolver.
jest.mock(
  "react-router/dom",
  () => jest.requireActual("react-router/dist/development/dom-export.js"),
  { virtual: true }
);