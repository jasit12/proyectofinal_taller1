//flujo: codigo del texto -> pdf publico -> visor nativo del navegador
import {Component,OnInit,OnDestroy} from '@angular/core';
import {CommonModule} from '@angular/common';
import {ActivatedRoute,RouterLink} from '@angular/router';
import {DomSanitizer,SafeResourceUrl} from '@angular/platform-browser';
import {Subscription} from 'rxjs';
import {BusquedaService} from './busquedas.service';

@Component({selector:'app-visor',imports:[CommonModule,RouterLink],templateUrl:'./visor.html',styles:[':host{display:block;width:100%;max-width:1100px;align-self:flex-start;}iframe{width:100%;height:75vh;border:1px solid var(--borde);margin-top:16px;}']})
export class VisorComponent implements OnInit,OnDestroy {
 documento:SafeResourceUrl|null=null;error='';cargando=true;private url:string|null=null;private solicitud?:Subscription;
 constructor(private servicio:BusquedaService,private ruta:ActivatedRoute,private sanitizer:DomSanitizer) {}
 ngOnInit(){const codigo=Number(this.ruta.snapshot.paramMap.get('codigo'));if(!Number.isInteger(codigo)||codigo<=0){this.error='Código de documento inválido.';this.cargando=false;return;}
  this.solicitud=this.servicio.documento(codigo).subscribe({next:blob=>{this.url=URL.createObjectURL(blob);this.documento=this.sanitizer.bypassSecurityTrustResourceUrl(this.url);this.cargando=false;},error:e=>{this.cargando=false;this.error=e.status===404?'El documento no está disponible.':e.status===0?'No se pudo conectar con el servidor.':'No se pudo abrir el documento.';}});
 }
 ngOnDestroy(){this.solicitud?.unsubscribe();if(this.url)URL.revokeObjectURL(this.url);}
}
