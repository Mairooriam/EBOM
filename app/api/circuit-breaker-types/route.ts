import { NextRequest, NextResponse } from 'next/server';
import { db, isDbConnected} from '../database';
import { CircuitBreakerType } from '../types';

export async function GET() {
  console.log('[api] db connected?', isDbConnected());
  //const database = db();
  //console.log('[api] db object present?', !!database);
  try {
    const stmt = db().prepare('SELECT * FROM circuit_breaker_types ORDER BY curve, phases, "In"');
    const types = stmt.all() as CircuitBreakerType[];
    return NextResponse.json(types);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch circuit breaker types' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { curve, phases, In, Ik }: Omit<CircuitBreakerType, 'ID'> = await request.json();
    
    const stmt = db().prepare(`
      INSERT INTO circuit_breaker_types (curve, phases, "In", Ik) 
      VALUES (?, ?, ?, ?)
    `);
    const result = stmt.run(curve, phases, In, Ik);
    
    return NextResponse.json({ 
      ID: result.lastInsertRowid, 
      curve, 
      phases, 
      In, 
      Ik 
    }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create circuit breaker type' }, { status: 500 });
  }
}


