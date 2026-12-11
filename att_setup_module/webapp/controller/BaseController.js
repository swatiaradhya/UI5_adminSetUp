sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "sap/ui/core/Fragment",
    "sap/m/MessageToast",
    "sap/m/MessageBox"
], function (Controller, Fragment, MessageToast, MessageBox) {
    "use strict";

    return Controller.extend("attsetupmodule.controller.BaseController", {
    
        // 1. Fragment Open & Close
        openFragment: function (sFragmentName) {
            var oView = this.getView();
            if (!this._mFragments) {
                this._mFragments = {};
            }
            if (!this._mFragments[sFragmentName]) {
                this._mFragments[sFragmentName] = Fragment.load({
                    id: oView.getId(),
                    name: sFragmentName,
                    controller: this
                }).then(function (oDialog) {
                    oView.addDependent(oDialog);
                    return oDialog;
                });
            }
            return this._mFragments[sFragmentName].then(function (oDialog) {
                oDialog.open();
                return oDialog;
            });
        },

        closeFragment: function (sDialogId) {
            console.log("inside BaseController closeFragment");
            var oDialog = this.byId(sDialogId);
            if (oDialog) {
                oDialog.close();
            }
        },

        validateFieldGroups: function (sGroupId) {
            var bIsValid = true;
            var groupId = this.getView().getControlsByFieldGroupId(sGroupId);
            groupId.forEach(function (oControl) {
                if (typeof oControl.setValueState !== "function") {
                    return;
                }
                var vValue = null;
                
                if (typeof oControl.getValue === "function") { // for input field
                    vValue = oControl.getValue(); //getting input values
                }else if (typeof oControl.getSelectedKey === "function") { // for switch
                    vValue = oControl.getSelectedKey();
                }

                if (vValue !== null) {
                    if (String(vValue).trim() === "") {
                        oControl.setValueState("Error");
                        oControl.setValueStateText("This field is required");
                        bIsValid = false;
                    } else {
                        oControl.setValueState("None");
                    }
                }
            });
            return bIsValid;
        },

        clearErrorStates: function (sGroupId) {
            this.getView().getControlsByFieldGroupId(sGroupId).forEach(function (oControl) {
                if (typeof oControl.setValueState === "function") {
                    oControl.setValueState("None");
                }
            });
        },

         // 2. Validation & Field Reset (Supports Input, TimePicker, DatePicker, Select, ComboBox)
        onInputChange: function (oEvent) {
            var oControl = oEvent.getSource();
            var vVal = oEvent.getParameter("value"); 

            if (vVal === undefined) {
                var vVal = (typeof oControl.getSelectedKey === "function")
                    ? oControl.getSelectedKey()
                    : (typeof oControl.getValue === "function" ? oControl.getValue() : "");
            }
            if (String(vVal).trim() !== "") {
                oControl.setValueState("None");
            }
        },

        DBdetails:function(tableName){
            return{
                url: "https://rest.kalpavrikshatechnologies.com/" + tableName,
                headers:{
                    name:"$2a$12$LC.eHGIEwcbEWhpi9gEA.umh8Psgnlva2aGfFlZLuMtPFjrMDwSui",
                    password:"$2a$12$By8zKifvRcfxTbabZJ5ssOsheOLdAxA2p6/pdaNvv1xy1aHucPm0u"
                }
            };
        },

        // 3. Common GET ajax call
        loadTableData: function (sModelName, sArrayPath) {
            var that = this;
            var oDbConfig = that.DBdetails("Shift");
            jQuery.ajax({
                url: oDbConfig.url,
                headers: oDbConfig.headers,
                method: "GET",
                contentType: "application/json",
                dataType: "json",
                success: function (vResponse) {
                    
                    var aRows = vResponse.value || vResponse.data || (Array.isArray(vResponse) ? vResponse : []);
                    that.getView().getModel(sModelName).setProperty(sArrayPath, aRows);
                },
                error: function (oError) {
                    MessageBox.error("Failed to load data: " + oError.statusText);
                }
            });
        },

        // common delete ajax call
        deleteRecord: function (tableName,sKeyField, sId, sDisplayName, fnOnSuccess) {
            if (!sId) {
                MessageBox.error("Cannot delete: ID is missing.");
                return;
            }
            var oDbConfig = this.DBdetails(tableName);
            var oFilter = {};
            oFilter[sKeyField] = sId;

            MessageBox.confirm("Are you sure you want to delete '" + (sDisplayName || sId) + "'?", {
                title: "Confirm Delete",
                emphasizedAction: MessageBox.Action.CANCEL,
                onClose: function (sAction) {
                    if (sAction === MessageBox.Action.OK) {
                        jQuery.ajax({
                            url: oDbConfig.url,
                            headers: oDbConfig.headers,
                            method: "DELETE",
                            contentType: "application/json",
                            data: JSON.stringify({ filters: oFilter }),
                            success: function () {
                                MessageToast.show("Deleted successfully!");
                                if (fnOnSuccess) { fnOnSuccess(); }
                            },
                            error: function (oError) {
                                MessageBox.error("Delete failed: " + oError.statusText);
                            }
                        });
                    }
                }
            });
        }


    
    });
});