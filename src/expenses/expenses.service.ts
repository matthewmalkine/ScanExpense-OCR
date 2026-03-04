import { Injectable } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';
import { ConfigService } from '@nestjs/config';
import * as Tesseract from 'tesseract.js';

@Injectable()
export class ExpensesService {

    private supabase;
    constructor(private configService: ConfigService) {
        this.supabase = createClient(
            this.configService.get("SUPABASE_URL")!,
            this.configService.get("SUPABASE_KEY")!
        );
    }
    async processReceipt(fileBuffer: Buffer) {
        console.log("Iniciando OCR...");

        const worker = await Tesseract.createWorker('por');
        const {data: {text} } = await worker.recognize(fileBuffer);
        await worker.terminate();

        const ValorExtraido = this.extractAmount(text);

        const {data, error} = await this.supabase
        .from('expenses')
        .insert([
            {
                description: "Nota Fiscal Processada",
                amount: ValorExtraido,
                ocr_raw_text: text,
                user_id: 'e8c417bc-7a10-4596-a6d3-e0a94e02e953'
            },
        ])
        .select();

        if (error) {
            console.error("Erro no Supabase", error);
            throw error
        }

        return data[0];                    
     }

     private extractAmount(text: string): number{
        const regex = /(?:TOTAL|VALOR|R\$)\s*:?\s*(\d+[.,]\d{2})/i;
        const match = text.match(regex);

        if (match) {
            return parseFloat(match[1].replace(',', '.'));
        }
        return 0;
        }
    }


