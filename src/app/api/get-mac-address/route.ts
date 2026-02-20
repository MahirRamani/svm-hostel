// app/api/get-mac-address/route.ts
import { exec } from 'child_process';
import { promisify } from 'util';
import { NextRequest, NextResponse } from 'next/server';

const execPromise = promisify(exec);

export async function GET(request: NextRequest) {
  try {
    const forwarded = request.headers.get('x-forwarded-for');
    const realIp = request.headers.get('x-real-ip');
    const clientIP = forwarded?.split(',')[0] || realIp || request.ip || '';
    
    // Remove IPv6 prefix if present
    const ip = clientIP.replace('::ffff:', '');
    
    if (!ip || ip === 'unknown') {
      return NextResponse.json({ 
        error: 'Could not determine IP address' 
      }, { status: 400 });
    }
    
    const macAddress = await getMacAddress(ip);
    
    return NextResponse.json({ 
      ip, 
      macAddress,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error getting MAC address:', error);
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 });
  }
}

async function getMacAddress(ip: string): Promise<string | null> {
  try {
    // First, ping to ensure entry in ARP table
    const pingCommand = process.platform === 'win32' 
      ? `ping -n 1 ${ip}` 
      : `ping -c 1 ${ip}`;
    
    try {
      await execPromise(pingCommand);
    } catch (e) {
      // Ping might fail but still populate ARP table
      console.log('Ping failed, trying ARP anyway');
    }
    
    // Then get MAC from ARP table
    let arpCommand: string;
    
    if (process.platform === 'win32') {
      arpCommand = `arp -a ${ip}`;
    } else {
      // Linux/Mac
      arpCommand = `arp -n ${ip}`;
    }
    
    const { stdout } = await execPromise(arpCommand);
    
    // Parse MAC address from output
    const macRegex = /([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})/;
    const match = stdout.match(macRegex);
    
    if (match) {
      // Normalize MAC address format to lowercase with colons
      return match[0].toLowerCase().replace(/-/g, ':');
    }
    
    return null;
  } catch (error) {
    console.error('Error in getMacAddress:', error);
    return null;
  }
}