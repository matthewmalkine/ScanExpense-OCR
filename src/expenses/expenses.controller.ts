import { Controller, Post, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ExpensesService } from './expenses.service';

@Controller('expenses')
export class ExpensesController {
    constructor(private readonly expensesService: ExpensesService) {}

    @Post('upload')
    @UseInterceptors(FileInterceptor('file'))
    async uploadReceipts(@UploadedFile() file: Express.Multer.File) {

        const result = await this.expensesService.processReceipt(file.buffer);

        return{
            message: 'Arquivo processado com sucesso!',
            data: result,
        };
    }
}
