import { Component, input, output } from '@angular/core';
import { FileSelectEvent, FileUpload } from 'primeng/fileupload';
import { PrimeIcons } from 'primeng/api';

@Component({
    selector: 'app-file-upload',
    templateUrl: './file-upload.component.html',
    imports: [FileUpload],
    standalone: true
})
export class FileUploadComponent {
    accept = input<string>('application/pdf');
    uploadHandler = output();
    protected readonly PrimeIcons = PrimeIcons;

    constructor() {

    }

    onFileSelect(event: any) {
        this.uploadHandler.emit(event);
    }
    // onSelect(event: FileSelectEvent) {
    //     const file = event.files[0];
    //
    //     if (file && file.size > 1048576) {
    //         this.fileUpload.clear();
    //
    //         this.validationError.emit(
    //             'El archivo supera el tamaño máximo permitido de 1 MB.'
    //         );
    //
    //         return;
    //     }
    // }
}
