// src/app/components/electoral-form/electoral-form.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ImageService, ActaElectoral, ResultadoElectoral, FormularioElectoralData } from '../../services/image.service';

@Component({
  selector: 'app-electoral-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './electoral-form.component.html',
  styleUrls: ['./electoral-form.component.css']
})
export class ElectoralFormComponent implements OnInit {
  
  actasSinProcesar: ActaElectoral[] = [];
  actaSeleccionada: any = null;
  resultados: ResultadoElectoral[] = [];
  imagenUrl: string = '';
  
  // Datos del formulario - ahora editables
  ubicacionId: number = 0;
  mesa: string = '';
  electoresHabilitados: number = 0;
  papeletas: number = 0;
  electores: number = 0;
  
  // Votos
  votosValidos: number = 0;
  votosBlancos: number = 0;
  votosNulos: number = 0;
  
  isLoading: boolean = false;
  error: string | undefined;
  imagenesActas: any[] = [];
  guardandoDatos: boolean = false;

  constructor(private imageService: ImageService) {}

  ngOnInit(): void {
    this.cargarActasSinProcesar();
    this.cargarResultados();
    this.getImagenesActas();
  }

  cargarActasSinProcesar(): void {
    this.imageService.getActasSinProcesar().subscribe(actas => {
      this.actasSinProcesar = actas;
    });
  }

  cargarResultados(): void {
    this.imageService.getResultadosElectorales().subscribe(resultados => {
      this.resultados = [...resultados];
      this.calcularVotosValidos();
    });
  }

  getImagenesActas(): void {
    this.isLoading = true;
    this.error = '';
    
    this.imageService.getImagenesActas().subscribe({
      next: (data) => {
        console.log('Imágenes obtenidas:', data);
        this.imagenesActas = Array.isArray(data) ? data : [data];
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error al obtener imágenes de actas:', error);
        this.error = 'Error al cargar las imágenes de actas';
        this.isLoading = false;
      }
    });
  }

  onActaSeleccionada(event: any): void {
    const actaId = event.target.value;
    if (actaId) {
      this.seleccionarActa(actaId);
    } else {
      this.limpiarSeleccion();
    }
  }

  seleccionarActa(actaId: string | number): void {
    this.isLoading = true;
    this.error = '';
    
    this.imageService.getImagen(actaId).subscribe({
      next: (data) => {
        console.log('Acta seleccionada', data);
        this.actaSeleccionada = data;
        
        // Cargar los valores en los campos editables
        this.ubicacionId = parseInt(data?.codigoUbicacion || data?.ubicacion || '111');
        this.mesa = data?.mesa || data?.numeroMesa || '001';
        this.electoresHabilitados = parseInt(data?.electores_habilitados || data?.numeroElectores || '250');
        this.papeletas = parseInt(data?.papeletas_entregadas || data?.numeroPapeletas || '250');
        this.electores = parseInt(data?.electores || data?.votos_emitidos || '245');
        
        if (data && data.url) {
          this.imagenUrl = data.url;
        } else if (data && data.imagen_url) {
          this.imagenUrl = data.imagen_url;
        } else {
          this.imagenUrl = './assets/1.jpeg';
        }
        
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error al obtener acta específica:', error);
        this.error = 'Error al cargar el acta seleccionada';
        this.isLoading = false;
        this.limpiarSeleccion();
      }
    });
  }

  limpiarSeleccion(): void {
    this.actaSeleccionada = null;
    this.imagenUrl = '';
    // Limpiar los campos editables
    this.ubicacionId = 0;
    this.mesa = '';
    this.electoresHabilitados = 0;
    this.papeletas = 0;
    this.electores = 0;
  }

  onVotosChange(candidato: string, votos: number): void {
    const resultado = this.resultados.find(r => r.candidato === candidato);
    if (resultado) {
      resultado.votos = votos;
      this.calcularVotosValidos();
    }
  }

  calcularVotosValidos(): void {
    this.votosValidos = this.resultados.reduce((total, resultado) => total + resultado.votos, 0);
  }

  onVotosBlancoChange(votos: number): void {
    this.votosBlancos = votos;
  }

  onVotosNulosChange(votos: number): void {
    this.votosNulos = votos;
  }

  // Métodos para actualizar los campos editables
  onUbicacionChange(ubicacion: number): void {
    this.ubicacionId = ubicacion;
  }

  onMesaChange(mesa: string): void {
    this.mesa = mesa;
  }

  onElectoresHabilitadosChange(electores: number): void {
    this.electoresHabilitados = electores;
  }

  onPapeletasChange(papeletas: number): void {
    this.papeletas = papeletas;
  }

  onElectoresChange(electores: number): void {
    this.electores = electores;
  }

  /**
   * Construye el JSON en el formato requerido y lo envía al servicio
   */
  grabar(): void {
    if (!this.actaSeleccionada) {
      // alert('Debe seleccionar un acta antes de grabar');
      return;
    }

    // Validar que se hayan ingresado datos mínimos
    if (this.ubicacionId === 0 || this.electoresHabilitados === 0 || this.papeletas === 0) {
      // alert('Debe completar al menos los campos básicos (Ubicación, Electores Habilitados, Papeletas)');
      return;
    }

    this.guardandoDatos = true;
    this.error = '';

    try {
      // Construir el JSON en el formato requerido usando los valores editables
      const datosFormulario: FormularioElectoralData = {
        acta: {
          ubicacionId: this.ubicacionId,
          electoresHabilitados: this.electoresHabilitados,
          papeletas: this.papeletas,
          votosValidos: this.votosValidos,
          votosBlancos: this.votosBlancos,
          votosNulos: this.votosNulos,
          imagenId: parseInt(this.actaSeleccionada?.id || '0')
        },
        votos: {}
      };

      // Construir el objeto votos con partidoId incremental del 1 al 8
      this.resultados.forEach((resultado, index) => {
        const partidoId = (index + 1).toString();
        datosFormulario.votos[partidoId] = resultado.votos;
      });

      console.log('Datos a enviar:', JSON.stringify(datosFormulario, null, 2));

      // Enviar los datos al servicio
      /* this.imageService.enviarDatosElectorales(datosFormulario).subscribe({
        next: (response) => {
          console.log('Respuesta del servidor:', response);
          // alert('Resultados guardados exitosamente');
          this.limpiarFormulario();
          this.guardandoDatos = false;
        },
        error: (error) => {
          console.error('Error al guardar los datos:', error);
          this.guardandoDatos = false;
          
          alert('Error al guardar los datos. Por favor, inténtelo nuevamente.');
        }
      }); */

    } catch (error) {
      console.error('Error al construir los datos:', error);
      this.error = 'Error al procesar los datos del formulario';
      this.guardandoDatos = false;
    }
  }

  private limpiarFormulario(): void {
    this.actaSeleccionada = null;
    this.imagenUrl = '';
    this.resultados.forEach(r => r.votos = 0);
    this.votosValidos = 0;
    this.votosBlancos = 0;
    this.votosNulos = 0;
    // Limpiar campos editables
    this.ubicacionId = 0;
    this.mesa = '';
    this.electoresHabilitados = 0;
    this.papeletas = 0;
    this.electores = 0;
    this.getImagenesActas();
  }

  /**
   * Método para mostrar los datos que se enviarían (útil para debugging)
   */
  /* previsualizarDatos(): void {
    if (!this.actaSeleccionada) {
      alert('Debe seleccionar un acta primero');
      return;
    }

    const datosFormulario: FormularioElectoralData = {
      acta: {
        ubicacionId: this.ubicacionId,
        electoresHabilitados: this.electoresHabilitados,
        papeletas: this.papeletas,
        votosValidos: this.votosValidos,
        votosBlancos: this.votosBlancos,
        votosNulos: this.votosNulos,
        imagenId: parseInt(this.actaSeleccionada?.id || '0')
      },
      votos: {}
    };

    this.resultados.forEach((resultado, index) => {
      const partidoId = (index + 1).toString();
      datosFormulario.votos[partidoId] = resultado.votos;
    });

    console.log('Vista previa de datos:', JSON.stringify(datosFormulario, null, 2));
    alert('Datos mostrados en la consola del navegador');
  } */
}