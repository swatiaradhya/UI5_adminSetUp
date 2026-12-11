/*global QUnit*/

sap.ui.define([
	"attsetupmodule/controller/AttSetup.controller"
], function (Controller) {
	"use strict";

	QUnit.module("AttSetup Controller");

	QUnit.test("I should test the AttSetup controller", function (assert) {
		var oAppController = new Controller();
		oAppController.onInit();
		assert.ok(oAppController);
	});

});
