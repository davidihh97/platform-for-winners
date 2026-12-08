// Textos, precio y datos de pago iniciales. Se editan en el panel: Plataforma → Editor → General.
import legal from './legal.js';

export default {
  price: 50,
  accessDays: 365,
  // Evaluación de cada tema: número de preguntas y nota mínima (%) para marcarlo como dominado.
  evalQuestions: 10,
  passScore: 70,
  wa: '593999769785',
  bank: {
    name: 'Banco Pichincha',
    type: 'Ahorros',
    account: '0000000000',
    holder: 'For Winners',
    holderId: '0000000000001',
  },
  legal,
  texts: {
    authEyebrow: 'Plataforma de admisión',
    authTitle: 'Todas las universidades.',
    authHighlight: 'Un solo pago.',
    authLead: 'Estudia el temario oficial de cada universidad tema por tema: teoría, ejercicios y simuladores que puedes repetir las veces que quieras.',
    facts: [
      { value: '34', label: 'universidades e institutos' },
      { value: '1.200+', label: 'temas del temario oficial' },
      { value: '$50', label: 'pago único · 12 meses' },
    ],
    loginTitle: 'Bienvenido de vuelta',
    loginLead: 'Ingresa con el correo y la contraseña de tu cuenta.',
    registerTitle: 'Crea tu cuenta',
    registerLead: 'Después pagas $50 por transferencia, nos envías el comprobante y activamos tu acceso.',
    terms: 'Leí y acepto los términos y condiciones: la cuenta es personal (una sesión a la vez), el contenido lleva mi nombre y cédula como marca de agua y compartirlo o grabarlo suspende el acceso.',
    refundNotice: 'Compra definitiva: el acceso no se cancela ni se revierte una vez activado, y no hay reembolsos por no aprobar el examen, no obtener cupo o considerar que el curso no te ayudó lo suficiente.',
    payAccept: 'Entiendo que la compra es definitiva y no reembolsable, y acepto los términos y condiciones.',
    termsUpdated: 'Actualizamos nuestros términos y condiciones. Léelos y acéptalos para seguir usando la plataforma.',
    payTitle: 'Activa tu acceso',
    payLead: 'Haz una transferencia desde cualquier banco del Ecuador y envíanos el comprobante. Apenas verifiquemos el pago, activamos tu cuenta y entras a todas las universidades.',
    paySteps: [
      'Abre la app de tu banco y elige Transferir a otra cuenta (interbancaria si no es {banco}).',
      'Transfiere {monto}.',
      'En concepto o descripción escribe {codigo}.',
      'Envíanos la foto del comprobante por WhatsApp o súbela aquí.',
      'Verificamos el pago y activamos tu acceso (de lunes a sábado, de 9:00 a 20:00). Esta pantalla se actualiza sola.',
    ],
    payWaiting: 'Esperando tu comprobante',
    payReview: 'Comprobante recibido · estamos verificando tu pago',
    payWhatsapp: 'Hola, soy {nombre} (cédula {cedula}). Te envío el comprobante de mi pago de {monto} para la Plataforma For Winners. Código: {codigo}',
    unisTitle: 'Elige tu universidad',
    unisLead: 'Cada curso sigue el temario oficial del examen de admisión. Puedes preparar varias universidades a la vez: tu pago incluye todas.',
  },
};
