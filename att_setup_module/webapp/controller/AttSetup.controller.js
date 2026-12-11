sap.ui.define([
    "sap/ui/core/mvc/Controller"
], (Controller) => {
    "use strict";

    return Controller.extend("attsetupmodule.controller.AttSetup", {
        onInit() {
            // calling this page router
            var oRouter = this.getOwnerComponent().getRouter();
            oRouter.getRoute("RouteAttSetup");
            },

        // on press of sidebar list items in split container
        onListItemPress: function (oEvent) {
            const sTargetId = oEvent.getParameter("listItem").data("to");
            const oSplitContainer = this.byId("SplitCont");
            const oTargetView = this.byId(sTargetId);

            oSplitContainer.toDetail(oTargetView);
        }
        
    });
});