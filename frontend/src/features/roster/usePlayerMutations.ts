import { useMutation, useQueryClient } from '@tanstack/react-query';
import { playersApi } from '@/api/players';
import type { CreatePlayerDto, UpdatePlayerDto } from '@/types/player';
import { queryKeys } from '@/lib/queryKeys';

export function useCreatePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreatePlayerDto) => playersApi.create(dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.players.all }),
  });
}

export function useUpdatePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: number; dto: UpdatePlayerDto }) => playersApi.update(id, dto),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.players.all }),
  });
}

export function useDeactivatePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => playersApi.deactivate(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.players.all }),
  });
}

export function useUploadPhoto() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, file }: { id: number; file: File }) => playersApi.uploadPhoto(id, file),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.players.all }),
  });
}

export function useReactivatePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => playersApi.reactivate(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.players.all }),
  });
}

export function useDeletePlayer() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => playersApi.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.players.all }),
  });
}
