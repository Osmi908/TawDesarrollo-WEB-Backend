import Swal from 'sweetalert2'

export const alertaExito = (titulo: string, texto: string) => Swal.fire({ icon: 'success', title: titulo, text: texto, confirmButtonText: 'Entendido', confirmButtonColor: '#e91e8f' })
export const alertaError = (titulo: string, texto: string) => Swal.fire({ icon: 'error', title: titulo, text: texto, confirmButtonText: 'Revisar', confirmButtonColor: '#e91e8f' })
export const alertaValidacion = (texto: string) => Swal.fire({ icon: 'warning', title: 'Revisa la información', text: texto, confirmButtonText: 'Entendido', confirmButtonColor: '#e91e8f' })
