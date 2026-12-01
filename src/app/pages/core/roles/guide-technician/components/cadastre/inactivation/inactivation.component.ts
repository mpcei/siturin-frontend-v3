import { Component, inject, OnInit } from '@angular/core';
import { InactivationCauseInterface } from '@/pages/core/shared/interfaces';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { ErrorMessageDirective } from '@utils/directives/error-message.directive';
import { LabelDirective } from '@utils/directives/label.directive';
import { CatalogueInterface } from '@utils/interfaces';
import { CatalogueTypeEnum } from '@utils/enums';
import { CatalogueService } from '@utils/services/catalogue.service';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { Button } from 'primeng/button';
import { MultiSelect } from 'primeng/multiselect';
import { FontAwesome } from '@/pages/public/icons/font-awesome';
import { ConfirmationService } from 'primeng/api';
import { CustomMessageService } from '@utils/services';
import {
    InternalInspectionService
} from '@/pages/core/roles/guide-technician/components/cadastre/services/internal-inspection.service';
import { Textarea } from 'primeng/textarea';
import { FileUploadComponent } from '@/pages/core/shared/components/file-upload-ui/file-upload.component';
import { CatalogueGuideRequirementsCodeEnum } from '@/pages/core/shared/components/regulation-simulator/enum';
import { Message } from 'primeng/message';
import { JsonPipe } from '@angular/common';

@Component({
    selector: 'app-inactivation',
    imports: [ErrorMessageDirective, LabelDirective, ReactiveFormsModule, Button, MultiSelect, Textarea, FileUploadComponent, Message, JsonPipe],
    templateUrl: './inactivation.component.html'
})
export class InactivationComponent implements OnInit {
    public ref = inject(DynamicDialogRef);
    public config = inject(DynamicDialogConfig);
    establishmentId?: string;
    cadastreId?: string;
    processId?: string;
    processType?: string;

    inactivationCauses = new FormControl<InactivationCauseInterface[]>([], Validators.required);
    observationControl = new FormControl<string>('', Validators.required);
    fileControl = new FormControl<any>(null, Validators.required);
    private readonly internalInspectionService = inject(InternalInspectionService);
    readonly catalogueService = inject(CatalogueService);
    readonly customMessageService = inject(CustomMessageService);
    private readonly confirmationService = inject(ConfirmationService);
    causes: CatalogueInterface[] = [];

    constructor() {
        this.establishmentId = this.config.data.establishmentId;
        this.cadastreId = this.config.data.cadastreId;
        this.processId = this.config.data.processId;
        this.processType = this.config.data.processType;
    }

    async ngOnInit() {
        await this.loadCatalogues();
    }

    createInactivation() {
        if (this.inactivationCauses.invalid || this.observationControl.invalid || this.fileControl.invalid) {
            this.inactivationCauses.markAllAsTouched();
            this.observationControl.markAllAsTouched();
            this.fileControl.markAllAsTouched();

            this.customMessageService.showModalError({
                summary:'Complete todos los campos',
                detail:'Verifique que haya llenado todo lo requerido'
            })
            return;
        }

        this.confirmationService.confirm({
            message: '¿Está seguro de inactivar?',
            header: 'Inactivar',
            icon: FontAwesome.BAN_SOLID,
            rejectButtonStyleClass: 'p-button-text',
            rejectButtonProps: {
                label: 'Cancelar',
                severity: 'danger',
                text: true
            },
            acceptButtonProps: {
                label: 'Sí, Inactivar'
            },
            accept: () => {
                let inactivationCauses = this.inactivationCauses.value as CatalogueInterface[];

                inactivationCauses = inactivationCauses.map((item) => {
                    return {
                        code: item.code,
                        name: item.name
                    };
                });

                const payload = {
                    establishmentId: this.establishmentId,
                    cadastreId: this.cadastreId,
                    processType: this.processType,
                    inactivationCauses,
                    observation: this.observationControl.value
                };

                const formData = new FormData();

                formData.append('payload', JSON.stringify(payload));
                formData.append('file', this.fileControl.value);

                console.log(payload);

                this.internalInspectionService.createInactivation(formData).subscribe({
                    next: (response) => {
                        this.customMessageService.showModalInfo({
                            summary: 'Proceso de inactivación completado de manera exitosa',
                            detail: 'Recuerde revisar su correo de manera permanente'
                        });
                        this.closeModal();
                    }
                });
            },
            key: 'confirmdialog'
        });
    }

    async loadCatalogues() {
        this.causes = await this.catalogueService.findByType(CatalogueTypeEnum.guide_internal_inactivation_causes);
    }

    closeModal() {
        this.ref.close({
            resultado: 'ok'
        });
    }

    onFileSelect(event: any) {
        console.log('onselect');
        console.log(event);
        this.fileControl.setValue(null);
        const file = event.files[0];
        this.fileControl.setValue(file);
    }

    onFileChange(event: any) {
        console.log('onchange');
        this.fileControl.setValue(null);
        console.log(event);
    }

    protected readonly FontAwesome = FontAwesome;
    protected readonly CatalogueGuideRequirementsCodeEnum = CatalogueGuideRequirementsCodeEnum;
}
