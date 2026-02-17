import { NextRequest, NextResponse } from 'next/server';
import { db, isDbConnected} from '../database';
import { Manufacturer } from '../types';

export async function GET() {
  try {
    const stmt = db().prepare('SELECT * FROM manufacturers ORDER BY name');
    const manufacturers = stmt.all() as Manufacturer[];
    return NextResponse.json(manufacturers);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch manufacturers' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name }: { name: string } = await request.json();
    
    const stmt = db().prepare('INSERT INTO manufacturers (name) VALUES (?)');
    const result = stmt.run(name);
    
    return NextResponse.json({ ID: result.lastInsertRowid, name }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to create manufacturer' }, { status: 500 });
  }
}
