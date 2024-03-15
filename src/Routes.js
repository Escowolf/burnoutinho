import React from "react";
import { BrowserRouter as Routes, Route, Switch } from "react-router-dom";
import HomePage from "./Pages/HomePage.js";
import ContactPage from "./Pages/ContactPage.js";

const Router = () => {
  return (
    <Routes>
      <Route exact path="/" component={HomePage} />
      <Route exact path="/contact" component={ContactPage} />
    </Routes>
  );
};

export default Routes;
