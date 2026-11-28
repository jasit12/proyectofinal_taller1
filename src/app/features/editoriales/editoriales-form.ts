//flujo: formulario html -> validacion local -> evento guardar -> componente padre -> servicio
import {Component,Input,Output,EventEmitter,OnChanges} from '@angular/core';
import {CommonModule} from '@angular/common';
import {FormsModule} from '@angular/forms';
import {Editorial,EditorialDatos} from './editoriales.model';
//formulario de editoriales
@Component({selector:'app-editoriales-form',imports:[CommonModule,FormsModule],templateUrl:'./editoriales-form.html',styleUrls:['../usuarios/components/persona-form-dialog/persona-form-dialog.css']})
export class EditorialForm implements OnChanges {
 @Input() registro:Editorial|null=null;
 @Input() guardando=false;
 @Input() error='';
 @Output() guardar=new EventEmitter<EditorialDatos>();
 @Output() cancelar=new EventEmitter<void>();
 datos:EditorialDatos={nombre:''};
 errorLocal='';
 //copia el registro recibido o limpia el formulario para adicionar
 ngOnChanges(cambios:import('@angular/core').SimpleChanges) {if(cambios['registro']) {this.datos=this.registro?{...this.registro}:{nombre:''};this.errorLocal='';}}
 //valida el nombre y emite guardar al componente de editoriales
 pedirGuardar() {
  if(this.guardando)return;
  this.errorLocal='';
  if(!this.datos.nombre.trim()){this.errorLocal='El nombre es obligatorio.';return;}
  if(this.datos.nombre.trim().length>40){this.errorLocal='El nombre supera el tamaño permitido.';return;}
  //envia los datos al padre; este formulario no hace la peticion http
  this.guardar.emit({...this.datos,nombre:this.datos.nombre.trim()});
 }
 //emite cancelar al componente de editoriales si no se esta guardando
 cerrar(){if(!this.guardando)this.cancelar.emit();}
}
