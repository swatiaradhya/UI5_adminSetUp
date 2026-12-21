sap.ui.define([
    "attsetupmodule/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/BusyIndicator"
], function (BaseController, JSONModel, MessageToast, MessageBox,BusyIndicator) {
    "use strict";

    return BaseController.extend("attsetupmodule.controller.AttPolicyPage", {

        onInit: function () {
            this.getView().setModel(new JSONModel(this._getEmptyPolicy()), "policyFormModel");
            this.getView().setModel(new JSONModel({ policyDataFromDB: [] }), "policyTableModel");
            this.onRefreshPolicyPress();
        },

        _getEmptyPolicy: function () {
            return {
                PolicyID: "", PolicyName: "", MaxGpsAccuracyM: "", GeofenceRadiusM: "",
                FaceAutoAcceptPct: "", FaceReviewPct: "", EvidenceRetentionDays: "", IsActive: true
            };
        },

         onRefreshPolicyPress: function () {
            this.loadTableData("AttendancePolicy","policyTableModel", "/policyDataFromDB");
        },

        onCreatePolicyPress:function(){
            this.getView().getModel("policyFormModel").setData(this._getEmptyPolicy());
            this.clearErrorStates("requiredPolicyField");
            this.openFragment("attsetupmodule.view.fragments.PolicyFormDialog");
        },

        onCancelPolicyDialog:function(){
            this.getView().getModel("policyFormModel").setData(this._getEmptyPolicy());
            this.clearErrorStates("requiredPolicyField");
            this.closeFragment("policyFormDialog");
        },

        onSavePolicy:function(){

            if (!this.validateFieldGroups("requiredPolicyField")) {
                MessageToast.show("Please fill in all required fields.");
                return;
            }

            var that = this;
            var inputData = this.getView().getModel("policyFormModel").getData();
            var payload = {
            
                "CustomerID": "CUS00000002",
                "PolicyName": inputData.PolicyName,
                "MaxGpsAccuracyM": inputData.MaxGpsAccuracyM,
                "GeofenceRadiusM": inputData.GeofenceRadiusM,
                "FaceAutoAcceptPct": inputData.FaceAutoAcceptPct,
                "FaceReviewPct": inputData.FaceReviewPct,
                "EvidenceRetentionDays": inputData.EvidenceRetentionDays,
                "IsActive": inputData.IsActive
            };
            var oDbConfig = this.DBdetails("AttendancePolicy");
            BusyIndicator.show(0);

            if(inputData.PolicyID){

                // Executing the PUT AJAX call
                jQuery.ajax({
                    url: oDbConfig.url,
                    headers: oDbConfig.headers,
                    type: "PUT",
                    contentType: "application/json",
                    
                    data: JSON.stringify(
                        { 
                            data: payload,
                            filters: { PolicyID: inputData.PolicyID } 
                        }),
                    
                    success: function (oResponse) {
                        BusyIndicator.hide();
                        console.log("inside Edit success",oResponse);
                        MessageToast.show("Edited Policy Details successfully!");
                        this.onRefreshPolicyPress();
                        this.onCancelPolicyDialog();
                        
                        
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
                        MessageToast.show("Saved Policy Details successfully!");
                        this.onRefreshPolicyPress();
                        this.onCancelPolicyDialog();
                       
                        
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

        onEditPolicyBtnPress:function(oEvent){
            var oRowData = Object.assign({}, oEvent.getSource().getBindingContext("policyTableModel").getObject());
            console.log("oRowData",oRowData);
            oRowData.IsActive = Boolean(Number(oRowData.IsActive));
            this.getView().getModel("policyFormModel").setData(oRowData);
            this.clearErrorStates("requiredPolicyField");
            this.openFragment("attsetupmodule.view.fragments.PolicyFormDialog");
        },

        onDeletePolicyBtnPress:function(oEvent){
            var that = this;
            var oCtx = oEvent.getSource().getBindingContext("policyTableModel");
            var clickedRowData = oCtx.getObject();
            console.log("inside onDeletePolicyBtnPress",clickedRowData,clickedRowData.PolicyID);
            this.deleteRecord("AttendancePolicy", "PolicyID", clickedRowData.PolicyID, clickedRowData.PolicyName, function () {
                that.onRefreshPolicyPress();
            });
        }

    });
}); 