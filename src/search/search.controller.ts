import { Controller, Get, Query, UsePipes, ValidationPipe } from '@nestjs/common';
import { SearchService } from './search.service';
import { SearchVehiclesDto } from './dto/search-vehicles.dto';

@Controller('api/vehicles')
export class SearchController {
    constructor(private readonly searchService: SearchService) { }

    @Get('search')
    @UsePipes(new ValidationPipe({ transform: true }))
    search(@Query() query: SearchVehiclesDto) {
        return this.searchService.searchVehicles(query);
    }
}
