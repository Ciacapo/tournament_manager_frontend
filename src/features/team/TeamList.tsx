import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trash2Icon, UserPen, PlusIcon } from "lucide-react";
import { TeamService } from "./team.service";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const TeamList = () => {
    const queryClient = useQueryClient();
    const { data: teams = [] } = useQuery({
        queryKey: ['teams'],
        queryFn: TeamService.list,
    })

    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogMode, setDialogMode] = useState<'create' | 'edit'>('create');
    const [name, setName] = useState('');
    const [editingTeamId, setEditingTeamId] = useState<number | null>(null);
    const [deletingTeamId, setDeletingTeamId] = useState<number | null>(null);

    const createMutation = useMutation({
        mutationFn: TeamService.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['teams'] });
            setDialogOpen(false);
            setName('');
        },
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: number; data: { team_name: string } }) =>
            TeamService.update({ id, data }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['teams'] });
            setDialogOpen(false);
            setName('');
            setEditingTeamId(null);
        },
    });

    const deleteMutation = useMutation({
        mutationFn: (id: number) => TeamService.delete(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['teams'] });
            setDeletingTeamId(null);
        },
    });

    const openCreate = () => {
        setDialogMode('create');
        setName('');
        setEditingTeamId(null);
        setDialogOpen(true);
    };

    const openEdit = (teamId: number, currentName: string) => {
        setDialogMode('edit');
        setEditingTeamId(teamId);
        setName(currentName);
        setDialogOpen(true);
    };

    const openDelete = (teamId: number) => {
        setDeletingTeamId(teamId);
    };

    const handleConfirm = () => {
        if (!name) return;
        if (dialogMode === 'create') {
            createMutation.mutate({ data: { team_name: name } });
        } else if (dialogMode === 'edit' && editingTeamId !== null) {
            updateMutation.mutate({ id: editingTeamId, data: { team_name: name } });
        }
    };

    const handleDelete = () => {
        if (deletingTeamId === null) return;
        deleteMutation.mutate(deletingTeamId);
    };

    return (
        <>
            <div className="flex items-center justify-end mb-4">
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                    <DialogTrigger>
                        <Button onClick={openCreate}>
                            <PlusIcon />
                            Nuova Squadra
                        </Button>
                    </DialogTrigger>

                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{dialogMode === 'create' ? 'Nuova squadra' : 'Modifica squadra'}</DialogTitle>
                        </DialogHeader>

                        <div className="mt-2">
                            <Input
                                placeholder="Inserisci il nome della squadra"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                        </div>

                        <div className="flex justify-end gap-2 mt-4">
                            <Button variant="ghost" onClick={() => setDialogOpen(false)}>
                                Annulla
                            </Button>
                            <Button onClick={handleConfirm} disabled={createMutation.isPending || updateMutation.isPending}>
                                Conferma
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="grid grid-cols-4 gap-6">
                {teams.map((team) => (
                    <Card key={team.id} className="relative">
                        <img
                            src={'/Logo-The-Cage.jpg'}
                            className="w-full h60 object-cover object-center"
                        />
                        <CardHeader>
                            <CardTitle className="font-bold text-lg text-center">{team.team_name}</CardTitle>
                        </CardHeader>
                        <CardFooter className="flex flex-row gap-2 mt-auto">
                            <Button
                                variant={'secondary'}
                                className='flex-1'
                                onClick={() => openEdit(team.id, team.team_name)}
                            >
                                Modifica
                                <UserPen />
                            </Button>

                            <AlertDialog>
                                <AlertDialogTrigger className='flex-1'>
                                    <Button className='w-full' variant={'destructive'} onClick={() => openDelete(team.id)}>
                                        Elimina
                                        <Trash2Icon />
                                    </Button>
                                </AlertDialogTrigger>

                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                        <AlertDialogTitle>Sei sicuro di voler eliminare questa squadra?</AlertDialogTitle>
                                        <AlertDialogDescription>
                                            Questa azione eliminerà la squadra dal sistema.
                                        </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                        <AlertDialogCancel>ANNULLA</AlertDialogCancel>
                                        <AlertDialogAction onClick={handleDelete} disabled={deleteMutation.isPending}>
                                            ELIMINA
                                        </AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </>
    )
}

export default TeamList