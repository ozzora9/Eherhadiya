export interface ExamRound {
  round: string;
  registrationStart: string;
  registrationEnd: string;
  writtenExam: string;
  practicalRegistrationStart?: string;
  practicalRegistrationEnd?: string;
  practicalExam?: string;
  resultDate: string;
  writtenFee: number;
  practicalFee?: number;
  locations: Array<{
    name: string;
    lat: number;
    lon: number;
    address: string;
  }>;
}

export interface Certification {
  id: string;
  name: string;
  category: string;
  difficulty: string;
  description: string;
  agency: string;
  exams: ExamRound[];
}

export interface Terminal {
  id: string;
  name: string;
  type: string;
  lat: number;
  lon: number;
  address: string;
  routes: number;
}

export function parseCertifications(xmlString: string): Certification[] {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlString, 'text/xml');
  
  const certElements = xmlDoc.querySelectorAll('certification');
  const certifications: Certification[] = [];
  
  certElements.forEach(cert => {
    const id = cert.getAttribute('id') || '';
    const name = cert.getAttribute('name') || '';
    const category = cert.getAttribute('category') || '';
    const difficulty = cert.getAttribute('difficulty') || '';
    const description = cert.querySelector('description')?.textContent || '';
    const agency = cert.querySelector('agency')?.textContent || '';
    
    const exams: ExamRound[] = [];
    const examElements = cert.querySelectorAll('exam');
    
    examElements.forEach(exam => {
      const round = exam.getAttribute('round') || '';
      const registrationStart = exam.querySelector('registrationStart')?.textContent || '';
      const registrationEnd = exam.querySelector('registrationEnd')?.textContent || '';
      const writtenExam = exam.querySelector('writtenExam')?.textContent || '';
      const practicalRegistrationStart = exam.querySelector('practicalRegistrationStart')?.textContent;
      const practicalRegistrationEnd = exam.querySelector('practicalRegistrationEnd')?.textContent;
      const practicalExam = exam.querySelector('practicalExam')?.textContent;
      const resultDate = exam.querySelector('resultDate')?.textContent || '';
      const writtenFee = parseInt(exam.querySelector('writtenFee')?.textContent || '0');
      const practicalFee = exam.querySelector('practicalFee')?.textContent 
        ? parseInt(exam.querySelector('practicalFee')?.textContent || '0')
        : undefined;
      
      const locations: Array<{name: string; lat: number; lon: number; address: string}> = [];
      const locationElements = exam.querySelectorAll('location');
      
      locationElements.forEach(loc => {
        locations.push({
          name: loc.getAttribute('name') || '',
          lat: parseFloat(loc.getAttribute('lat') || '0'),
          lon: parseFloat(loc.getAttribute('lon') || '0'),
          address: loc.getAttribute('address') || '',
        });
      });
      
      exams.push({
        round,
        registrationStart,
        registrationEnd,
        writtenExam,
        practicalRegistrationStart: practicalRegistrationStart || undefined,
        practicalRegistrationEnd: practicalRegistrationEnd || undefined,
        practicalExam: practicalExam || undefined,
        resultDate,
        writtenFee,
        practicalFee,
        locations,
      });
    });
    
    certifications.push({
      id,
      name,
      category,
      difficulty,
      description,
      agency,
      exams,
    });
  });
  
  return certifications;
}

export function parseTerminals(xmlString: string): Terminal[] {
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(xmlString, 'text/xml');
  
  const terminalElements = xmlDoc.querySelectorAll('terminal');
  const terminals: Terminal[] = [];
  
  terminalElements.forEach(terminal => {
    terminals.push({
      id: terminal.getAttribute('id') || '',
      name: terminal.getAttribute('name') || '',
      type: terminal.getAttribute('type') || '',
      lat: parseFloat(terminal.getAttribute('lat') || '0'),
      lon: parseFloat(terminal.getAttribute('lon') || '0'),
      address: terminal.getAttribute('address') || '',
      routes: parseInt(terminal.getAttribute('routes') || '0'),
    });
  });
  
  return terminals;
}
