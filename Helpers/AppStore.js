// Helpers/AppStore.js
import { makeAutoObservable } from 'mobx';

class AppStore {
    textField = {
        cylinderField: null,
        engineField: "",
        oemColorDescField: "",
        scannedField: "",
        mannualField: "",
        trimField: "",
        milesInField: "",
        responsibleField: "",
        crAnnoucementField: "",
        customTrimField: "",
        notesField: "",
        scannedField: "",
        mannualField: null,
        trimField: "",
        milesInField: "",
    };

    dropDown = {
        storeId: "",
        bodyTypeId: "",
        doors: "",
        extColorId: "",
        intColorId: "",
        interiorTypeId: "",
        transmissionId: "",
        driveTrainId: "",
        vehicleFamilyId: "",
        uniCode: "",
        emissionType: "",
        buyerId: "",
    };

    constructor() {
        makeAutoObservable(this);
    }
    setTextField(field, value) {
        this.textField[field] = value;
    }

    // Method to set multiple text fields at once
    setTextFields(newFields) {
        this.textField = { ...this.textField, ...newFields };
    }
}


const appStore = new AppStore();
export default appStore;
