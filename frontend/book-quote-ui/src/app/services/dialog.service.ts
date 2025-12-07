import { Injectable, ComponentRef, ApplicationRef, createComponent, EnvironmentInjector, Injector } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
    providedIn: 'root'
})
export class DialogService {
    private componentRef: ComponentRef<any> | null = null;

    constructor(
        private appRef: ApplicationRef,
        private injector: EnvironmentInjector
    ) { }

    open<T>(component: any, data?: any): Subject<any> {
        const result = new Subject<any>();

        // Create component
        const componentRef = createComponent(component, {
            environmentInjector: this.injector,
            elementInjector: Injector.create({
                providers: [
                    { provide: 'dialogData', useValue: data || {} },
                    {
                        provide: 'dialogRef', useValue: {
                            close: (value: any) => {
                                result.next(value);
                                result.complete();
                                this.close();
                            }
                        }
                    }
                ]
            })
        });

        // Attach to application
        this.appRef.attachView(componentRef.hostView);
        const domElem = (componentRef.hostView as any).rootNodes[0] as HTMLElement;
        document.body.appendChild(domElem);

        this.componentRef = componentRef;

        return result;
    }

    close(): void {
        if (this.componentRef) {
            this.appRef.detachView(this.componentRef.hostView);
            this.componentRef.destroy();
            this.componentRef = null;
        }
    }
}
