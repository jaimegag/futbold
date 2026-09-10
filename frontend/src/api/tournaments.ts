import type { Tournament, CreateTournamentDto, UpdateTournamentDto, StandingsResponse, StandingsRow, CreateStandingRequest, UpdateStandingRequest, BracketResponse, BracketMatch, CreateExternalMatchRequest, UpdateExternalMatchRequest } from '@/types/tournament';
import { API_BASE } from './config';
import { handleResponse } from './client';

const BASE = `${API_BASE}/api`;

export const tournamentsApi = {
  getAll: (): Promise<Tournament[]> =>
    fetch(`${BASE}/tournaments`, { credentials: 'include' }).then(r => handleResponse<Tournament[]>(r)),

  getById: (id: number): Promise<Tournament> =>
    fetch(`${BASE}/tournaments/${id}`, { credentials: 'include' }).then(r => handleResponse<Tournament>(r)),

  create: (dto: CreateTournamentDto): Promise<Tournament> =>
    fetch(`${BASE}/tournaments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
      credentials: 'include',
    }).then(r => handleResponse<Tournament>(r)),

  update: (id: number, dto: UpdateTournamentDto): Promise<Tournament> =>
    fetch(`${BASE}/tournaments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dto),
      credentials: 'include',
    }).then(r => handleResponse<Tournament>(r)),

  delete: (id: number): Promise<void> =>
    fetch(`${BASE}/tournaments/${id}`, { method: 'DELETE', credentials: 'include' })
      .then(r => { if (!r.ok) return handleResponse<void>(r); }),

  activate: (id: number): Promise<Tournament> =>
    fetch(`${BASE}/tournaments/${id}/activate`, { method: 'PATCH', credentials: 'include' })
      .then(r => handleResponse<Tournament>(r)),

  deactivate: (id: number): Promise<Tournament> =>
    fetch(`${BASE}/tournaments/${id}/deactivate`, { method: 'PATCH', credentials: 'include' })
      .then(r => handleResponse<Tournament>(r)),

  getStandings: (tournamentId: number): Promise<StandingsResponse> =>
    fetch(`${BASE}/tournaments/${tournamentId}/standings`, { credentials: 'include' }).then(r => handleResponse<StandingsResponse>(r)),

  addStanding: (tournamentId: number, req: CreateStandingRequest): Promise<StandingsRow> =>
    fetch(`${BASE}/tournaments/${tournamentId}/standings`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req), credentials: 'include',
    }).then(r => handleResponse<StandingsRow>(r)),

  updateStanding: (tournamentId: number, standingId: number, req: UpdateStandingRequest): Promise<StandingsRow> =>
    fetch(`${BASE}/tournaments/${tournamentId}/standings/${standingId}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req), credentials: 'include',
    }).then(r => handleResponse<StandingsRow>(r)),

  deleteStanding: (tournamentId: number, standingId: number): Promise<void> =>
    fetch(`${BASE}/tournaments/${tournamentId}/standings/${standingId}`, { method: 'DELETE', credentials: 'include' })
      .then(r => { if (!r.ok) throw new Error('Delete failed'); }),

  getBracket: (tournamentId: number): Promise<BracketResponse> =>
    fetch(`${BASE}/tournaments/${tournamentId}/bracket`, { credentials: 'include' }).then(r => handleResponse<BracketResponse>(r)),

  createExternalMatch: (tournamentId: number, req: CreateExternalMatchRequest): Promise<BracketMatch> =>
    fetch(`${BASE}/tournaments/${tournamentId}/bracket/external`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req), credentials: 'include',
    }).then(r => handleResponse<BracketMatch>(r)),

  deleteExternalMatch: (tournamentId: number, externalMatchId: number): Promise<void> =>
    fetch(`${BASE}/tournaments/${tournamentId}/bracket/external/${externalMatchId}`, { method: 'DELETE', credentials: 'include' })
      .then(r => { if (!r.ok) throw new Error('Delete failed'); }),

  updateExternalMatch: (tournamentId: number, externalMatchId: number, req: UpdateExternalMatchRequest): Promise<BracketMatch> =>
    fetch(`${BASE}/tournaments/${tournamentId}/bracket/external/${externalMatchId}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(req), credentials: 'include',
    }).then(r => handleResponse<BracketMatch>(r)),
};
