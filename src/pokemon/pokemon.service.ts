import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreatePokemonDto } from './dto/create-pokemon.dto';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Pokemon } from './entities/pokemon.entity';
import { isValidObjectId, Model } from 'mongoose';

@Injectable()
export class PokemonService {
  constructor(
    @InjectModel(Pokemon.name)
    private readonly pokemonModel: Model<Pokemon>,
  ) {}

  async create(createPokemonDto: CreatePokemonDto) {
    createPokemonDto.name = createPokemonDto.name.toLocaleLowerCase();
    try {
      const pokemon = await this.pokemonModel.create(createPokemonDto);
      return pokemon;
    } catch (error) {
      this.handleExceptions(error);
    }
  }

  findAll() {
    return `This action returns all pokemon`;
  }

  async findOne(term: string) {
    console.log(term);
  
    let pokemon: Pokemon|null = null
    //buscar por no
    if(!isNaN(+term)){
      pokemon = await this.pokemonModel.findOne({no:+term});
    }
    //buscar por id
    if(!pokemon && isValidObjectId(term)){
      pokemon = await this.pokemonModel.findById(term);
    }
    if(!pokemon){
      pokemon = await this.pokemonModel.findOne({name : term.toLowerCase().trim()})
    }
    if(!pokemon) throw new NotFoundException(`Pokemon with id, name or no "${term}" not found`)
    return pokemon;
  }

  async update(term: string, updatePokemonDto: UpdatePokemonDto) {
    const pokemon = await this.findOne(term)
    console.log(pokemon)
    if(updatePokemonDto) updatePokemonDto.name = updatePokemonDto.name?.toLowerCase();

    try {
      await pokemon.updateOne(updatePokemonDto)
      return {... pokemon.toJSON(), ...updatePokemonDto}
    } catch (error) {
      this.handleExceptions(error);
    }

    
  }

  async remove(id: string):Promise<any> {
    //const pokemon = await this.findOne(id);
   // await pokemon.deleteOne()
    //this.pokemonModel.findByIdAndDelete(id)
    //const result = await this.pokemonModel.findByIdAndDelete(id);
    const {deletedCount} = await this.pokemonModel.deleteOne({_id:id})
    if(deletedCount === 0) throw new BadRequestException(`Pokemon with id "${id}" not found`);
    return;
  }

  private handleExceptions(error:any){
    if(error.code === 11000){
    
        throw new BadRequestException(`Pokemon Exist in DB ${JSON.stringify(error.keyValue)}`)
      }
      console.log(error)
      throw new InternalServerErrorException(`Can't create Pokemon - Check Server Logs`)
  }
}
