

"use client";

import * as React from "react";
import { useState, useMemo } from "react";
import PageHeader from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import {
  PlusCircle,
  Edit,
  Trash2,
  ChevronDown,
} from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useCategories } from "@/hooks/use-categories";
import type { Category, Subcategory } from "@/types";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

const CHART_COLORS = ["text-chart-1", "text-chart-2", "text-chart-3", "text-chart-4", "text-chart-5"];

const CategoryForm = ({
  category,
  onSuccess,
}: {
  category?: Category | null;
  onSuccess: () => void;
}) => {
  const { addCategory, updateCategory } = useCategories();
  const [name, setName] = useState(category?.label || "");
  const [type, setType] = useState<"income" | "expense">(
    category?.type || "expense"
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !type) return;

    if (category) {
      updateCategory({ ...category, label: name, type });
    } else {
      addCategory({
        label: name,
        type: type,
        subcategories: [],
      });
    }
    onSuccess();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nombre de la Categoría</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej: Comida"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="type">Tipo</Label>
        <Select
          value={type}
          onValueChange={(v) => setType(v as "income" | "expense")}
        >
          <SelectTrigger id="type">
            <SelectValue placeholder="Seleccionar tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="expense">Gasto</SelectItem>
            <SelectItem value="income">Ingreso</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <DialogFooter>
        <Button type="submit">Guardar Categoría</Button>
      </DialogFooter>
    </form>
  );
};

const SubcategoryForm = ({
  parentCategory,
  subcategory,
  onSuccess,
}: {
  parentCategory: Category;
  subcategory?: Subcategory | null;
  onSuccess: () => void;
}) => {
  const { addSubcategory, updateSubcategory } = useCategories();
  const [name, setName] = useState(subcategory?.label || "");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !parentCategory) return;

    if (subcategory) {
      updateSubcategory(parentCategory.value, { ...subcategory, label: name });
    } else {
      addSubcategory(parentCategory.value, {
        label: name,
      });
    }

    onSuccess();
  };
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Nombre de la Subcategoría</Label>
        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej: Restaurante"
          required
        />
      </div>
      <DialogFooter>
        <Button type="submit">Guardar Subcategoría</Button>
      </DialogFooter>
    </form>
  );
};

interface CategoryRowProps {
  category: Category;
  index: number;
  openStates: Record<string, boolean>;
  dialogsOpen: Record<string, boolean>;
  toggleOpen: (value: string) => void;
  setDialogsOpen: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
  closeDialog: (key: string) => void;
  deleteCategory: (value: string) => void;
  deleteSubcategory: (parentValue: string, subValue: string) => void;
}

const CategoryRow = ({ 
    category, 
    index, 
    openStates, 
    dialogsOpen, 
    toggleOpen, 
    setDialogsOpen, 
    closeDialog, 
    deleteCategory, 
    deleteSubcategory 
}: CategoryRowProps) => {
    
    const subcategoriesToShow = useMemo(() => {
        const subs = category.subcategories || [];
        return subs;
    }, [category]);

    const categoryDialogKey = `edit-${category.value}`;
    const hasSubcategories = subcategoriesToShow.length > 0;
    const colorClass = CHART_COLORS[index % CHART_COLORS.length] || "text-primary";
    const isOpen = openStates[category.value];
    
    return (
        <Collapsible
            key={category.value}
            open={isOpen}
            onOpenChange={() => toggleOpen(category.value)}
            className="rounded-xl border-transparent"
        >
            <div className="relative pr-24 py-2">
                <CollapsibleTrigger asChild disabled={!hasSubcategories}>
                    <div className="flex items-center" role="button">
                        <div className="w-5 h-5 flex items-center justify-center">
                            {hasSubcategories && (
                                <ChevronDown className={cn("h-5 w-5 transition-transform", !isOpen && "-rotate-90")} />
                            )}
                        </div>
                        <div className="flex flex-col ml-3">
                            <span className="font-medium text-sm leading-tight">
                                {category.label}
                            </span>
                            <span
                                className={cn(
                                "text-xs px-1.5 py-0.5 rounded-full mt-1 w-min",
                                category.type === "income"
                                    ? "bg-green-100 text-green-800"
                                    : "bg-red-100 text-red-800"
                                )}
                            >
                                {category.type === "income" ? "Ingreso" : "Gasto"}
                            </span>
                        </div>
                    </div>
                </CollapsibleTrigger>
                
                <div className="absolute right-12 top-1/2 -translate-y-1/2">
                    <Dialog
                        open={dialogsOpen[categoryDialogKey]}
                        onOpenChange={(isOpen) =>
                        setDialogsOpen((prev) => ({
                            ...prev,
                            [categoryDialogKey]: isOpen,
                        }))
                        }
                    >
                        <DialogTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <Edit className="h-4 w-4" />
                        </Button>
                        </DialogTrigger>
                        <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Editar Categoría</DialogTitle>
                        </DialogHeader>
                        <CategoryForm
                            category={category}
                            onSuccess={() => closeDialog(categoryDialogKey)}
                        />
                        </DialogContent>
                    </Dialog>
                </div>

                <div className="absolute right-1 top-1/2 -translate-y-1/2">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteCategory(category.value)}
                    >
                        <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                </div>
            </div>

             <CollapsibleContent className="space-y-1 py-2">
                <div className="border-l-2 ml-8 pl-5 border-l-muted/50">
                  {subcategoriesToShow.map((sub) => {
                    const subDialogKey = `edit-sub-${category.value}-${sub.value}`;
                    
                    return (
                      <div key={sub.value} className="relative pr-24 py-2">
                          <div className="flex items-center gap-3">
                              <div className="flex-1">
                                  <Badge variant={category.type === 'income' ? 'success' : 'destructive'}>{sub.label}</Badge>
                              </div>
                          </div>
                          <div className="absolute right-12 top-1/2 -translate-y-1/2">
                              <Dialog
                              open={dialogsOpen[subDialogKey]}
                              onOpenChange={(isOpen) =>
                                  setDialogsOpen((prev) => ({
                                  ...prev,
                                  [subDialogKey]: isOpen,
                                  }))
                              }
                              >
                              <DialogTrigger asChild>
                                  <Button variant="ghost" size="icon" disabled={sub.value === 'other'}>
                                    <Edit className="h-4 w-4" />
                                  </Button>
                              </DialogTrigger>
                              <DialogContent>
                                  <DialogHeader>
                                  <DialogTitle>Editar Subcategoría</DialogTitle>
                                  </DialogHeader>
                                  <SubcategoryForm
                                  parentCategory={category}
                                  subcategory={sub}
                                  onSuccess={() => closeDialog(subDialogKey)}
                                  />
                              </DialogContent>
                              </Dialog>
                          </div>
                          <div className="absolute right-1 top-1/2 -translate-y-1/2">
                              <Button
                              variant="ghost"
                              size="icon"
                              disabled={sub.value === 'other'}
                              onClick={() =>
                                  deleteSubcategory(category.value, sub.value)
                              }
                              >
                              <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                          </div>
                      </div>
                    );
                  })}
                  <div className="pt-1 pl-8">
                    <Dialog
                      open={dialogsOpen[`new-sub-${category.value}`]}
                      onOpenChange={(isOpen) =>
                        setDialogsOpen((prev) => ({
                          ...prev,
                          [`new-sub-${category.value}`]: isOpen,
                        }))
                      }
                    >
                      <DialogTrigger asChild>
                        <Button variant="link" size="sm" className="p-0 h-auto text-xs">
                          <PlusCircle className="mr-1 h-3 w-3" />
                          Añadir subcategoría
                        </Button>
                      </DialogTrigger>
                      <DialogContent>
                        <DialogHeader>
                          <DialogTitle>
                            Nueva Subcategoría para {category.label}
                          </DialogTitle>
                        </DialogHeader>
                        <SubcategoryForm
                          parentCategory={category}
                          onSuccess={() =>
                            closeDialog(`new-sub-${category.value}`)
                          }
                        />
                      </DialogContent>
                    </Dialog>
                  </div>
                </div>
              </CollapsibleContent>
        </Collapsible>
    );
}

export default function CategoriesPage() {
  const { categories, deleteCategory, deleteSubcategory } = useCategories();
  const [openStates, setOpenStates] = useState<Record<string, boolean>>({});
  const [dialogsOpen, setDialogsOpen] = useState<Record<string, boolean>>({});

  const toggleOpen = (value: string) => {
    setOpenStates((prev) => ({ ...prev, [value]: !prev[value] }));
  };

  const closeDialog = (key: string) =>
    setDialogsOpen((prev) => ({ ...prev, [key]: false }));

  return (
    <div className="space-y-8">
      <PageHeader
        title="Categorías"
        description="Gestiona tus categorías de ingresos y gastos."
      >
        <Dialog
          open={dialogsOpen["new-category"]}
          onOpenChange={(isOpen) =>
            setDialogsOpen((prev) => ({ ...prev, "new-category": isOpen }))
          }
        >
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2 h-4 w-4" />
              Nueva Categoría
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Crear Nueva Categoría</DialogTitle>
            </DialogHeader>
            <CategoryForm onSuccess={() => closeDialog("new-category")} />
          </DialogContent>
        </Dialog>
      </PageHeader>

      <Card>
        <CardContent className="p-4 space-y-2">
          {categories.map((category, index) => (
            <CategoryRow 
              key={category.value}
              category={category}
              index={index}
              openStates={openStates}
              dialogsOpen={dialogsOpen}
              toggleOpen={toggleOpen}
              setDialogsOpen={setDialogsOpen}
              closeDialog={closeDialog}
              deleteCategory={deleteCategory}
              deleteSubcategory={deleteSubcategory}
            />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
