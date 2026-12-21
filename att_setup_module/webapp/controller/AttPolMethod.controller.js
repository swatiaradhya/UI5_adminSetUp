sap.ui.define([
    "attsetupmodule/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/BusyIndicator"
], function (BaseController, JSONModel, MessageToast, MessageBox,BusyIndicator) {
    "use strict";

    return BaseController.extend("attsetupmodule.controller.AttPolMethod", {

        onInit: function () {
            this.getView().setModel(new JSONModel(this._getEmptyPolicy()), "methodFormModel");
            this.getView().setModel(new JSONModel({ methodDataFromDB: [] }), "methodTableModel");
            this.onRefreshPolicyMethodPress();
        },

        _getEmptyPolicy: function () {
            return {
                PolicyMethodID: "", PolicyID: "", Method: "", RequiredLocation: true,
                RequiredEvidence: true, FallbackMethod: "", IsEnabled: true, policyData:[]
            };
        },

        _getPolicyIDfromDB:function(){
            
            this.loadTableData("AttendancePolicy", "methodFormModel", "/policyData");
        },

         onRefreshPolicyMethodPress: function () {
            this._getPolicyIDfromDB();
            this.loadTableData("AttendancePolicyMethod","methodTableModel", "/methodDataFromDB");
        },

        onCreateMethodPress:function(){
            this._getPolicyIDfromDB();
            this.getView().getModel("methodFormModel").setData(this._getEmptyPolicy());
            this.clearErrorStates("requiredMethodField");
            this.openFragment("attsetupmodule.view.fragments.PolicyMethodDialog");
        },

        onCancelMethodDialog:function(){
            this.getView().getModel("methodFormModel").setData(this._getEmptyPolicy());
            this.clearErrorStates("requiredMethodField");
            this.closeFragment("policyMethodDialog");
        },

        onSaveMethod:function(){

            if (!this.validateFieldGroups("requiredMethodField")) {
                MessageToast.show("Please fill in all required fields.");
                return;
            }

            var that = this;
            var inputData = this.getView().getModel("methodFormModel").getData();
            console.log("inisde onSaveMethod:inputData.PolicyID",inputData.PolicyID);
            var payload = {
            
                "PolicyID":inputData.PolicyID,
                "CustomerID": "CUS00000002",
                "Method": inputData.Method,
                "RequiredLocation": inputData.RequiredLocation,
                "RequiredEvidence": inputData.RequiredEvidence,
                "FallbackMethod": inputData.FallbackMethod,
                "IsEnabled": inputData.IsEnabled
            };
            var oDbConfig = this.DBdetails("AttendancePolicyMethod");
            BusyIndicator.show(0);

            if(inputData.PolicyMethodID){

                // Executing the PUT AJAX call
                jQuery.ajax({
                    url: oDbConfig.url,
                    headers: oDbConfig.headers,
                    type: "PUT",
                    contentType: "application/json",
                    
                    data: JSON.stringify(
                        { 
                            data: payload,
                            filters: { PolicyMethodID: inputData.PolicyMethodID } 
                        }),
                    
                    success: function (oResponse) {
                        BusyIndicator.hide();
                        console.log("inside Edit success",oResponse);
                        MessageToast.show("Edited Policy Method Details successfully!");
                        this.onRefreshPolicyMethodPress();
                        this.onCancelMethodDialog();
                        
                        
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
                        MessageToast.show("Saved Policy Method Details successfully!");
                        this.onRefreshPolicyMethodPress();
                        this.onCancelMethodDialog();
                        
                        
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

        onEditPolicyMethodBtnPress:function(oEvent){
            this._getPolicyIDfromDB();
            var oRowData = Object.assign({}, oEvent.getSource().getBindingContext("methodTableModel").getObject());
            console.log("oRowData",oRowData);
            oRowData.IsEnabled = Boolean(Number(oRowData.IsEnabled));
            oRowData.RequiredLocation = Boolean(Number(oRowData.RequiredLocation));
            oRowData.RequiredEvidence = Boolean(Number(oRowData.RequiredEvidence));
            this.getView().getModel("methodFormModel").setData(oRowData);
            this.clearErrorStates("requiredMethodField");
            this.openFragment("attsetupmodule.view.fragments.PolicyMethodDialog");
        },

        onDeletePolicyMethodBtnPress:function(oEvent){
            var that = this;
            var oCtx = oEvent.getSource().getBindingContext("methodTableModel");
            var clickedRowData = oCtx.getObject();
            console.log("inside onDeletePolicyMethodBtnPress",clickedRowData,clickedRowData.PolicyMethodID);
            this.deleteRecord("AttendancePolicyMethod", "PolicyMethodID", clickedRowData.PolicyMethodID, clickedRowData.Method, function () {
                that.onRefreshPolicyMethodPress();
            });
        }

    });
}); 