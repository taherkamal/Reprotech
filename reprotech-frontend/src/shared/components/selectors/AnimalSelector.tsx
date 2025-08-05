import React, { useState, useEffect } from 'react';
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { selectorsService, AnimalSelector as AnimalSelectorType } from '@/services/fastApiServices';

interface AnimalSelectorProps {
  value?: number;
  onValueChange?: (value: number | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  filters?: {
    species?: string;
    breed?: string;
    sex?: string;
    role?: string;
    status?: string;
    customer_id?: number;
    location?: string;
    breeding_ready?: boolean;
  };
  showDetails?: boolean;
  multiple?: boolean;
  selectedValues?: number[];
  onMultipleValueChange?: (values: number[]) => void;
}

export function AnimalSelector({
  value,
  onValueChange,
  placeholder = "Select animal...",
  disabled = false,
  className,
  filters = {},
  showDetails = true,
  multiple = false,
  selectedValues = [],
  onMultipleValueChange
}: AnimalSelectorProps) {
  const [open, setOpen] = useState(false);
  const [animals, setAnimals] = useState<AnimalSelectorType[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch animals from FastAPI
  const fetchAnimals = async (query?: string) => {
    try {
      setLoading(true);
      const params = {
        ...filters,
        query,
        limit: 50,
        include_inactive: false
      };
      
      const response = await selectorsService.getAnimalSelector(params);
      setAnimals(response);
    } catch (error) {
      console.error('Failed to fetch animals:', error);
      setAnimals([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnimals();
  }, [filters]);

  useEffect(() => {
    if (open && searchQuery) {
      const timeoutId = setTimeout(() => {
        fetchAnimals(searchQuery);
      }, 300);
      return () => clearTimeout(timeoutId);
    }
  }, [searchQuery, open]);

  const selectedAnimal = animals.find(animal => animal.id === value);
  const selectedAnimals = animals.filter(animal => selectedValues.includes(animal.id));

  const handleSelect = (animalId: number) => {
    if (multiple) {
      const newValues = selectedValues.includes(animalId)
        ? selectedValues.filter(id => id !== animalId)
        : [...selectedValues, animalId];
      onMultipleValueChange?.(newValues);
    } else {
      onValueChange?.(animalId === value ? undefined : animalId);
      setOpen(false);
    }
  };

  const formatAnimalDisplay = (animal: AnimalSelectorType) => {
    if (showDetails) {
      return (
        <div className="flex flex-col">
          <div className="font-medium">
            {animal.name} ({animal.animal_id})
          </div>
          <div className="text-sm text-muted-foreground">
            {animal.species} • {animal.breed} • {animal.sex} • {animal.role}
          </div>
          {animal.customer_name && (
            <div className="text-xs text-muted-foreground">
              Owner: {animal.customer_name}
            </div>
          )}
        </div>
      );
    }
    return `${animal.name} (${animal.animal_id})`;
  };

  if (multiple) {
    return (
      <div className={cn("w-full", className)}>
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              role="combobox"
              aria-expanded={open}
              className="w-full justify-between"
              disabled={disabled}
            >
              {selectedAnimals.length > 0 ? (
                <div className="flex flex-wrap gap-1">
                  {selectedAnimals.slice(0, 3).map(animal => (
                    <Badge key={animal.id} variant="secondary" className="text-xs">
                      {animal.name}
                    </Badge>
                  ))}
                  {selectedAnimals.length > 3 && (
                    <Badge variant="secondary" className="text-xs">
                      +{selectedAnimals.length - 3} more
                    </Badge>
                  )}
                </div>
              ) : (
                placeholder
              )}
              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-full p-0" align="start">
            <Command>
              <CommandInput
                placeholder="Search animals..."
                value={searchQuery}
                onValueChange={setSearchQuery}
              />
              <CommandList>
                <CommandEmpty>
                  {loading ? "Loading..." : "No animals found."}
                </CommandEmpty>
                <CommandGroup>
                  {animals.map((animal) => (
                    <CommandItem
                      key={animal.id}
                      value={`${animal.name} ${animal.animal_id} ${animal.species} ${animal.breed}`}
                      onSelect={() => handleSelect(animal.id)}
                    >
                      <Check
                        className={cn(
                          "mr-2 h-4 w-4",
                          selectedValues.includes(animal.id) ? "opacity-100" : "opacity-0"
                        )}
                      />
                      {formatAnimalDisplay(animal)}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
      </div>
    );
  }

  return (
    <div className={cn("w-full", className)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            aria-expanded={open}
            className="w-full justify-between"
            disabled={disabled}
          >
            {selectedAnimal ? formatAnimalDisplay(selectedAnimal) : placeholder}
            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-full p-0" align="start">
          <Command>
            <CommandInput
              placeholder="Search animals..."
              value={searchQuery}
              onValueChange={setSearchQuery}
            />
            <CommandList>
              <CommandEmpty>
                {loading ? "Loading..." : "No animals found."}
              </CommandEmpty>
              <CommandGroup>
                {animals.map((animal) => (
                  <CommandItem
                    key={animal.id}
                    value={`${animal.name} ${animal.animal_id} ${animal.species} ${animal.breed}`}
                    onSelect={() => handleSelect(animal.id)}
                  >
                    <Check
                      className={cn(
                        "mr-2 h-4 w-4",
                        value === animal.id ? "opacity-100" : "opacity-0"
                      )}
                    />
                    {formatAnimalDisplay(animal)}
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>
    </div>
  );
} 
