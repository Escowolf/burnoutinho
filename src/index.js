import React from "react";
import ReactDOM from "react-dom";
import App from "./App"; // Importe o componente principal da sua aplicação

// Renderiza o componente principal dentro do elemento com o id "root" no HTML
ReactDOM.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
  document.getElementById("root"),
);
