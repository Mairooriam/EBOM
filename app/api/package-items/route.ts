import { NextRequest, NextResponse } from 'next/server';
import { db, isDbConnected} from '../database';
import { PackageItem } from '../types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const packageId = searchParams.get('package_id');
    
    let query = `
      SELECT pi.*, pb.part_type, pb.description as part_description, 
             m.name as manufacturer_name, pb.price as base_price
      FROM package_item pi
      JOIN parts_base pb ON pi.item_id = pb.ID
      LEFT JOIN manufacturers m ON pb.manufacturer_id = m.ID
    `;
    const params: any[] = [];
    
    if (packageId) {
      query += ' WHERE pi.package_id = ?';
      params.push(packageId);
    }
    
    query += ' ORDER BY pi.ID';
    
    const stmt = db().prepare(query);
    const items = stmt.all(...params);
    
    return NextResponse.json(items);
  } catch (error) {
    return NextResponse.json({ error: 'Failed to fetch package items' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('[package-items POST] Request received');
    const body = await request.json();
    console.log('[package-items POST] Body:', body);
    
    const { package_template_id, part_base_id, quantity, notes } = body;

    if (!db()) {
      throw new Error('Database not connected');
    }

    const stmt = db().prepare(`
      INSERT INTO package_items (package_template_id, part_base_id, quantity, notes) 
      VALUES (?, ?, ?, ?)
    `);
    const result = stmt.run(package_template_id, part_base_id, quantity, notes || null);

    return NextResponse.json({ 
      ID: result.lastInsertRowid,
      package_template_id,
      part_base_id,
      quantity,
      notes
    }, { status: 201 });
  } catch (error) {
    console.error('[package-items POST] Error:', error);
    return NextResponse.json({ 
      error: 'Failed to create package item',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
