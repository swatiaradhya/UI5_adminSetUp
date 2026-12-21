sap.ui.define([
    "sap/ui/core/mvc/Controller",
    "attsetupmodule/controller/BaseController",
    "sap/ui/model/json/JSONModel",
    "sap/m/MessageToast",
    "sap/m/MessageBox",
    "sap/ui/core/BusyIndicator"
], (Controller,BaseController,JSONModel,MessageToast,MessageBox,BusyIndicator) => {
    "use strict";

    return BaseController.extend("attsetupmodule.controller.AttShiftPage", {
        onInit() {

            
            var shiftForm = new JSONModel(this.defaultShiftData());
            this.getView().setModel(shiftForm,"shiftFormModel");
            this.getView().setModel(new JSONModel({ shiftsDataFromDB: [] }), "shiftTableModel");
            this.onRefreshPress();
        },

        defaultShiftData:function(){
            return{
                ShiftID:"",
                ShiftName:"",
                StartTime:"",
                EndTime:"",
                BreakTime:"",
                GraceTime:"",
                isActive:true,
                CrossMidnight:false,
            
            };

        },

        onCreatePress:function(){
            this.getView().getModel("shiftFormModel").setData(this.defaultShiftData());
            this.clearErrorStates("requiredShiftField");
            this.openFragment("attsetupmodule.view.fragments.ShiftFormDialog");
        },

        // onclick of save button in dialog form
        onSaveShiftDialog:function(){
            console.log("inside onSaveShiftDialog",this.validateFieldGroups("requiredShiftField"));
            if (!this.validateFieldGroups("requiredShiftField")) {
                MessageToast.show("Please fill in all required fields.");
                return;
            }

            
            var inputData = this.getView().getModel("shiftFormModel").getData();

            console.log("inputData.ShiftName",inputData.ShiftName);

            //sending shift data to DB
            var payload = { 
                        //"ShiftID": "", 
                        "ShiftName": inputData.ShiftName, 
                        "StartTime": inputData.StartTime, 
                        "EndTime": inputData.EndTime, 
                        "BreakTime": Number(inputData.BreakTime), 
                        "GraceTime": Number(inputData.GraceTime), 
                        "CrossMidnight": inputData.CrossMidnight, 
                        "isActive": inputData.isActive 
            };
            var oDbConfig = this.DBdetails("Shift");

            console.log("inputData.ShiftID",inputData.ShiftID);
            BusyIndicator.show(0);
            //checking shiftID for POST/PUT operation
            if(inputData.ShiftID){
                // Executing the PUT AJAX call
                jQuery.ajax({
                    url: oDbConfig.url,
                    headers: oDbConfig.headers,
                    type: "PUT",
                    contentType: "application/json",
                    
                    data: JSON.stringify(
                        { 
                            data: payload,
                            filters: { ShiftID: inputData.ShiftID } 
                        }),
                    
                    success: function (oResponse) {
                        BusyIndicator.hide();
                        console.log("inside Edit success",oResponse);
                        MessageToast.show("Edited Shift Details successfully!");
                        this.onRefreshPress();
                        this.onCancelShiftDialog();
                        
                        
                    }.bind(this),
                    error: function (oError) {
                        BusyIndicator.hide();
                        console.error("PUT failed:", oError);
                        console.error("Exact Server Error:", oError.responseText);
                        MessageBox.error("Server Error: " + oError.responseText);
                        MessageBox.error("Failed to edit data. Status: " + oError.status);
                    }.bind(this)
                }); 
            }else
            {
                // Executing the POST AJAX call
                jQuery.ajax({
                    url: oDbConfig.url,
                    headers: oDbConfig.headers,
                    type: "POST",
                    contentType: "application/json",
                    
                                    
                    data: JSON.stringify({data:payload}),
                    success: function (oResponse) {
                        BusyIndicator.hide();
                        console.log("inside post success",oResponse);
                        MessageToast.show("Saved Shift Details successfully!");
                        this.onRefreshPress();
                        this.onCancelShiftDialog();
                        
                        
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

        onEditBtnPress:function(oEvent){
            // getting the binding context of the clicked row from table model
            var oContext = oEvent.getSource().getBindingContext("shiftTableModel");
            var clickedRowData = oContext.getObject();
            console.log("inside onEditBtnPress",clickedRowData.ShiftID);

            // copy the row so editing in the dialog doesn't edit the table row before Save
            var oEditData = Object.assign({}, clickedRowData);
            oEditData.CrossMidnight = Boolean(Number(oEditData.CrossMidnight));
            oEditData.isActive = Boolean(Number(oEditData.isActive));

            // load the data into shiftFormModel (this automatically changes dialog title to "Edit Shift")
            this.getView().getModel("shiftFormModel").setData(oEditData);
            //this.clearErrorStates("requiredShiftField");
            this.openFragment("attsetupmodule.view.fragments.ShiftFormDialog");

        },

        onDeleteBtnPress:function(oEvent){
            var that = this;
            var oCtx = oEvent.getSource().getBindingContext("shiftTableModel");
            var clickedRowData = oCtx.getObject();
            console.log("inside onDeleteBtnPress",clickedRowData,clickedRowData.ShiftID);
            this.deleteRecord("Shift", "ShiftID", clickedRowData.ShiftID, clickedRowData.ShiftName, function () {
            that.onRefreshPress();
            });
        },

        onRefreshPress: function () {
            console.log("inside onRefreshPress");
            this.loadTableData("Shift","shiftTableModel", "/shiftsDataFromDB");
        },

        onCancelShiftDialog:function(){
            console.log("inside onCancelShiftDialog");
            this.clearErrorStates("requiredShiftField");
            this.getView().getModel("shiftFormModel").setData(this.defaultShiftData());
            this.closeFragment("shiftFormDialog");
        },

                 
    });
});