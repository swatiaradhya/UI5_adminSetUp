sap.ui.define([
    "attsetupmodule/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/BusyIndicator"
], function (BaseController, JSONModel, MessageToast, MessageBox,BusyIndicator) {
    "use strict";

    return BaseController.extend("attsetupmodule.controller.BranchGeoPage", {

        onInit: function () {
            this.getView().setModel(new JSONModel(this._getEmptyGeofence()), "geofenceFormModel");
            this.getView().setModel(new JSONModel({ geofencesFromDB: [] }), "geofenceTableModel");

            this.onRefreshGeofencePress();
        
        },

       _getEmptyGeofence: function () {
            return {
                GeofenceID: "",
                BranchCode: "",
                Latitude: "",
                Longitude: "",
                RadiusM: "",
                IsActive: true
            };
        },

        onRefreshGeofencePress: function () {
            this.loadTableData("BranchGeofence", "geofenceTableModel", "/geofencesFromDB");
        },

         onCreateGeofencePress: function () {
            this.getView().getModel("geofenceFormModel").setData(this._getEmptyGeofence());
            this.clearErrorStates("requiredGeofenceField");
            this.openFragment("attsetupmodule.view.fragments.BranchGeoDialog");
        },

        onCancelGeofenceDialog: function () {
            this.getView().getModel("geofenceFormModel").setData(this._getEmptyGeofence());
            this.clearErrorStates("requiredGeofenceField");
            this.closeFragment("branchGeofenceDialog");
        },
       

        onSaveGeofence:function(){

            if (!this.validateFieldGroups("requiredGeofenceField")) {
                MessageToast.show("Please fill in all required fields.");
                return;
            }

            var that = this;
            var inputData = this.getView().getModel("geofenceFormModel").getData();
            console.log("inputData.BranchCode",inputData.BranchCode)
            var payload = {
                "BranchCode":inputData.BranchCode,
                "Latitude": Number(inputData.Latitude),
                "Longitude": Number(inputData.Longitude),
                "RadiusM": Number(inputData.RadiusM),
                "IsActive": Boolean(inputData.IsActive),
            
            };
            var oDbConfig = this.DBdetails("BranchGeofence");
            BusyIndicator.show(0);

            if(inputData.GeofenceID){

                // Executing the PUT AJAX call
                jQuery.ajax({
                    url: oDbConfig.url,
                    headers: oDbConfig.headers,
                    type: "PUT",
                    contentType: "application/json",
                    
                    data: JSON.stringify(
                        { 
                            data: payload,
                            filters: { GeofenceID: inputData.GeofenceID } 
                        }),
                    
                    success: function (oResponse) {
                        BusyIndicator.hide();
                        console.log("inside Edit success",oResponse);
                        MessageToast.show("Edited Geofence Details successfully!");
                        this.onRefreshGeofencePress();
                        this.onCancelGeofenceDialog();
                        
                        
                    }.bind(this),
                    error: function (oError) {
                        BusyIndicator.hide();
                        console.error("PUT failed:", oError);
                        console.error("Exact Server Error:", oError.responseText);
                        MessageBox.error("Server Error: " + oError.responseText);
                        MessageBox.error("Failed to edit data. Status: " + oError.status);
                    }.bind(this)
                }); 

            }else{
                jQuery.ajax({
                    url: oDbConfig.url,
                    headers: oDbConfig.headers,
                    type: "POST",
                    contentType: "application/json",
                             
                    data: JSON.stringify({data:payload}),
                    success: function (oResponse) {
                        BusyIndicator.hide();
                        console.log("inside post success",oResponse);
                        MessageToast.show("Saved Geofence Details successfully!");
                        this.onRefreshGeofencePress();
                        this.onCancelGeofenceDialog();
                        
                        
                    }.bind(this),
                    error: function (oError) {
                        BusyIndicator.hide();
                        console.error("POST failed:", oError);
                        console.error("Exact Server Error:", oError.responseText);
                        MessageBox.error("Server Error: " + oError.responseText);
                        MessageBox.error("Failed to save data. Status: " + oError.status);
                    }.bind(this)
                }); 

                
            }

        },

        onEditGeofenceBtnPress:function(oEvent){
            var oRowData = Object.assign({}, oEvent.getSource().getBindingContext("geofenceTableModel").getObject());
            console.log("oRowData",oRowData);
            oRowData.IsActive = Boolean(Number(oRowData.IsActive));
           
            this.getView().getModel("geofenceFormModel").setData(oRowData);
            this.clearErrorStates("requiredGeofenceField");
            this.openFragment("attsetupmodule.view.fragments.BranchGeoDialog");
        },

        onDeleteGeofenceBtnPress:function(oEvent){
            var that = this;
            var oCtx = oEvent.getSource().getBindingContext("geofenceTableModel");
            var clickedRowData = oCtx.getObject();
            console.log("inside onDeleteGeofenceBtnPress",clickedRowData,clickedRowData.GeofenceID);
            this.deleteRecord("BranchGeofence", "GeofenceID", clickedRowData.GeofenceID, clickedRowData.BranchCode, function () {
                that.onRefreshGeofencePress();
            });
        }

    });
}); 