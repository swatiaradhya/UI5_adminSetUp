sap.ui.define([
    "sap/ui/core/mvc/Controller"
], (Controller) => {
    "use strict";

    return Controller.extend("attsetupmodule.controller.LandingPage", {
        onInit() {
        },
        press:function(){
             this.getOwnerComponent().getRouter().navTo("RouteAttSetup");
        }
    });
});