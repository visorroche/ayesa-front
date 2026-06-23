import { Injectable, signal, PLATFORM_ID, Inject } from '@angular/core';
import { AuthService } from './auth.service';
import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import { API_ENDPOINTS } from '../config/api-endpoints';

@Injectable({
  providedIn: 'root'
})
export class CloudFrontService {
  private readonly CLOUDFRONT_URL = API_ENDPOINTS.cloudfront;
  
  // Lista de imágenes disponibles en S3/CloudFront
  private imageList = signal<string[]>([]);

  constructor(
    private authService: AuthService,
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  getImageUrls(): string[] {
    const urls = this.imageList().map(imagePath => `${this.CLOUDFRONT_URL}${imagePath}`);
    console.log('All CloudFront URLs (proxy):', urls);
    return urls;
  }

  async getImagesForProposal(proposalId: string): Promise<string[]> {
    await this.ensureSignedCookies();
    
    const imageTypes = ['conta', 'cpf', 'proposta', 'rg'];
    const extensions = ['.jpeg', '.jpg', '.png', '.pdf'];
    const validUrls: string[] = [];
    
    for (const type of imageTypes) {
      for (const ext of extensions) {
        const imagePath = `chubb/${proposalId}_${type}${ext}`;
        const url = `${this.CLOUDFRONT_URL}${imagePath}`;
        
        try {
          await this.http.head(url, { withCredentials: true }).toPromise();
          
          if (ext === '.pdf') {
            const imageUrl = await this.convertPdfToImage(url);
            validUrls.push(imageUrl);
          } else {
            validUrls.push(url);
          }
          break;
        } catch (error) {
          continue;
        }
      }
    }
    
    // console.log('Valid CloudFront URLs:', validUrls);
    return validUrls;
  }

  async getDocumentsForCartaoTodos(proposalId: string): Promise<string[]> {
    await this.ensureSignedCookies();
    
    const documentTypes = ['conta', 'cpf', 'proposta', 'rg'];
    const extensions = ['.jpeg', '.jpg', '.png', '.pdf'];
    const validUrls: string[] = [];
    
    for (const type of documentTypes) {
      for (const ext of extensions) {
        const documentPath = `cartao_de_todos/${proposalId}_${type}${ext}`;
        const url = `${this.CLOUDFRONT_URL}${documentPath}`;
        
        try {
          await this.http.head(url, { withCredentials: true }).toPromise();
          
          if (ext === '.pdf') {
            const imageUrl = await this.convertPdfToImage(url);
            validUrls.push(imageUrl);
          } else {
            validUrls.push(url);
          }
          break;
        } catch (error) {
          continue;
        }
      }
    }
    
    return validUrls;
  }

  async getDocumentsForDn2(files: string | string[]): Promise<{url: string, name: string}[]> {
    if (!files) {
      return [];
    }
    
    const fileList = Array.isArray(files) ? files : files.split(', ');
    
    // Filtrar solo archivos visuales (excluir archivos de audio)
    const visualFiles = fileList.filter(filePath => {
      const ext = filePath.toLowerCase();
      return ext.endsWith('.pdf') || ext.endsWith('.jpg') || ext.endsWith('.jpeg') || ext.endsWith('.png');
    });
    
    if (visualFiles.length === 0) {
      return [];
    }
    
    await this.ensureSignedCookiesForDn2();
    const validDocs: {url: string, name: string}[] = [];
    
    for (const filePath of visualFiles) {
      const url = `${this.CLOUDFRONT_URL}cartao_de_todos/${filePath}`;
      const fileName = filePath.split('/').pop() || filePath;
      
      try {
        await this.http.head(url, { withCredentials: true }).toPromise();
        
        if (filePath.toLowerCase().endsWith('.pdf')) {
          const imageUrls = await this.convertPdfToImages(url);
          imageUrls.forEach((imageUrl, index) => {
            validDocs.push({
              url: imageUrl,
              name: `${fileName} - Página ${index + 1}`
            });
          });
        } else {
          validDocs.push({ url, name: fileName });
        }
      } catch (error) {
        console.error('Error loading file:', filePath, error);
        continue;
      }
    }
    
    return validDocs;
  }
  
  private async ensureSignedCookies(): Promise<void> {
    if (!this.authService.hasValidCookies()) {
      try {
        await this.authService.getSignedCookies().toPromise();
        console.log('Signed cookies obtained successfully');
      } catch (error) {
        console.error('Failed to get signed cookies:', error);
        throw error;
      }
    }
  }

  private async ensureSignedCookiesForDn2(): Promise<void> {
    try {
      this.authService.clearCookies();
      await this.authService.getSignedCookiesForDn2().toPromise();
      console.log('DN2 signed cookies obtained successfully');
    } catch (error) {
      console.error('Failed to get DN2 signed cookies:', error);
      throw error;
    }
  }
  
  // Método para hacer peticiones a CloudFront con cookies
  getImageWithCredentials(imagePath: string) {
    return this.http.get(`${this.CLOUDFRONT_URL}${imagePath}`, {
      withCredentials: true,
      responseType: 'blob'
    });
  }

  private async convertPdfToImages(pdfUrl: string): Promise<string[]> {
    if (!isPlatformBrowser(this.platformId)) {
      return [pdfUrl];
    }
    
    try {
      const pdfBlob = await this.http.get(pdfUrl, {
        withCredentials: true,
        responseType: 'blob'
      }).toPromise();
      
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = new URL('pdfjs-dist/build/pdf.worker.mjs', import.meta.url).toString();
      
      const arrayBuffer = await pdfBlob!.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const imageUrls: string[] = [];
      
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d')!;
        
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        await page.render({ canvasContext: context, viewport, canvas }).promise;
        imageUrls.push(canvas.toDataURL('image/jpeg', 0.8));
      }
      
      return imageUrls;
    } catch (error) {
      console.error('Error converting PDF to images:', error);
      return [pdfUrl];
    }
  }

  private async convertPdfToImage(pdfUrl: string): Promise<string> {
    const images = await this.convertPdfToImages(pdfUrl);
    return images[0] || pdfUrl;
  }
  

}