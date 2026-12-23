sap.ui.define([
    "attsetupmodule/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/BusyIndicator"
], function (BaseController, JSONModel, MessageToast, MessageBox,BusyIndicator) {
    "use strict";

    return BaseController.extend("attsetupmodule.controller.AttEmployeeShiftPage", {

        onInit: function () {
            this.getView().setModel(new JSONModel(this._getEmptyEmpShift()), "empShiftFormModel");
            this.getView().setModel(new JSONModel({ empShiftsFromDB: [] }), "empShiftTableModel");
            this.getView().setModel(new JSONModel({
                shifts: [],
                policies: [],
                branches: [],
                empDetails: []
            }), "lookupModel");
            this.onRefreshEmpShiftPress();
        },

        _getEmptyEmpShift: function () {
            return {
                MappingID: "",
                CustomerID:"",
                EmployeeID: "",
                ShiftID: "",
                PolicyID: "",
                BranchCode: "",
                ValidFrom: "",
                ValidTo: ""
            };
        },

        _loadAllLookups: function () {
            var that = this;
            //var oLookup = this.getView().getModel("lookupModel");

            that.loadTableData("Shift", "lookupModel", "/shifts");
            that.loadTableData("AttendancePolicy", "lookupModel", "/policies");
            that.loadTableData("BranchGeofence", "lookupModel", "/branches");
            that.loadTableData("EmployeeDetails","lookupModel","/empDetails");

        },


        onRefreshEmpShiftPress: function () {
            this._loadAllLookups();
            this.loadTableData("EmployeeShift", "empShiftTableModel", "/empShiftsFromDB");
        },

        onCreateEmpShiftPress: function () {
            this._loadAllLookups();
            this.getView().getModel("empShiftFormModel").setData(this._getEmptyEmpShift());
            this.clearErrorStates("requiredEmpShiftField");
            this.openFragment("attsetupmodule.view.fragments.EmployeeShiftDialog");
        },

         onSaveEmpShift:function(){

            if (!this.validateFieldGroups("requiredEmpShiftField")) {
                MessageToast.show("Please fill in all required fields.");
                return;
            }

            var that = this;
            var inputData = this.getView().getModel("empShiftFormModel").getData();
            var payload = {
            
               
                "EmployeeID": inputData.EmployeeID,
                "ShiftID": inputData.ShiftID,
                "PolicyID": inputData.PolicyID,
                "BranchCode": inputData.BranchCode,
                "ValidFrom": inputData.ValidFrom,
                "ValidTo": inputData.ValidTo
            };
            var oDbConfig = this.DBdetails("EmployeeShift");
            BusyIndicator.show(0);

            if(inputData.MappingID){

                // Executing the PUT AJAX call
                jQuery.ajax({
                    url: oDbConfig.url,
                    headers: oDbConfig.headers,
                    type: "PUT",
                    contentType: "application/json",
                    
                    data: JSON.stringify(
                        { 
                            data: payload,
                            filters: { MappingID: inputData.MappingID } 
                        }),
                    
                    success: function (oResponse) {
                        BusyIndicator.hide();
                        console.log("inside Edit success",oResponse);
                        MessageToast.show("Edited Employee Shift Details successfully!");
                        this.onRefreshEmpShiftPress();
                        this.onCancelEmpShiftDialog();
                        
                        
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
                        MessageToast.show("Saved Employee Shift Details successfully!");
                        this.onRefreshEmpShiftPress();
                        this.onCancelEmpShiftDialog();
                        
                        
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

        onCancelEmpShiftDialog: function () {
            this.getView().getModel("empShiftFormModel").setData(this._getEmptyEmpShift());
            this.clearErrorStates("requiredEmpShiftField");
            this.closeFragment("employeeShiftDialog");
        },

         onEditEmpShiftBtnPress: function (oEvent) {
            this._loadAllLookups();
            var oRowData = Object.assign({}, oEvent.getSource().getBindingContext("empShiftTableModel").getObject());
            this.getView().getModel("empShiftFormModel").setData(oRowData);
            this.clearErrorStates("requiredEmpShiftField");
            this.openFragment("attsetupmodule.view.fragments.EmployeeShiftDialog");
        },

        onDeleteEmpShiftBtnPress: function (oEvent) {
            var that = this;
            var rowData = oEvent.getSource().getBindingContext("empShiftTableModel").getObject();
            this.deleteRecord("EmployeeShift", "MappingID", rowData.MappingID, rowData.EmployeeID, function () {
                that.onRefreshEmpShiftPress();
            });
        },

    });
});

           
       
