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
        },

        onToggleSidebar: function () {
            var oSplitCont = this.byId("SplitCont");
            if (sap.ui.Device.system.phone) {
                // On phones, SplitContainer switches between master and detail pages
                if (oSplitCont.getCurrentMasterPage() === oSplitCont.getCurrentPage()) {
                    oSplitCont.backDetail();
                } else {
                    oSplitCont.toMaster(this.createId("adminMaster"));
                }
            } else {
                // On tablets in ShowHideMode, show/hide the master drawer
                if (oSplitCont.isMasterShown()) {
                    oSplitCont.hideMaster();
                } else {
                    oSplitCont.showMaster();
                }
            }
        },
        
    });
});