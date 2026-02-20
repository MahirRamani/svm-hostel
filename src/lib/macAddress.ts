// lib/macAddress.ts
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);

export async function getMacAddressFromIP(ipAddress: string): Promise<string | null> {
  if (ipAddress === 'unknown' || ipAddress === '127.0.0.1' || ipAddress === '::1') {
    return null;
  }

  try {
    // Platform-specific ARP commands
    const isWindows = process.platform === 'win32';
    const isLinux = process.platform === 'linux';
    const isMac = process.platform === 'darwin';

    let command: string;
    
    if (isWindows) {
      command = `arp -a ${ipAddress}`;
    } else if (isLinux) {
      command = `arp -n ${ipAddress}`;
    } else if (isMac) {
      command = `arp -n ${ipAddress}`;
    } else {
      return null;
    }

    const { stdout } = await execPromise(command);
    
    // Parse MAC address from ARP output
    const macAddress = parseMacFromArpOutput(stdout, process.platform);
    return macAddress;
  } catch (error) {
    console.error('Error getting MAC address:', error);
    return null;
  }
}

function parseMacFromArpOutput(output: string, platform: string): string | null {
  // MAC address regex pattern
  const macRegex = /([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})/;
  
  if (platform === 'win32') {
    // Windows format: xx-xx-xx-xx-xx-xx
    const match = output.match(macRegex);
    return match ? match[0].toLowerCase().replace(/-/g, ':') : null;
  } else {
    // Linux/Mac format: xx:xx:xx:xx:xx:xx
    const lines = output.split('\n');
    for (const line of lines) {
      const match = line.match(macRegex);
      if (match && !line.includes('incomplete')) {
        return match[0].toLowerCase();
      }
    }
  }
  
  return null;
}

// Alternative: Ping then check ARP (more reliable)
export async function pingAndGetMac(ipAddress: string): Promise<string | null> {
  if (ipAddress === 'unknown' || ipAddress === '127.0.0.1' || ipAddress === '::1') {
    return null;
  }

  try {
    const isWindows = process.platform === 'win32';
    
    // Ping the IP first to ensure it's in ARP table
    const pingCommand = isWindows 
      ? `ping -n 1 -w 1000 ${ipAddress}` 
      : `ping -c 1 -W 1 ${ipAddress}`;
    
    await execPromise(pingCommand).catch(() => {
      // Ignore ping failures, we just want to populate ARP table
    });

    // Small delay to ensure ARP table is updated
    await new Promise(resolve => setTimeout(resolve, 100));

    // Now get MAC from ARP table
    return await getMacAddressFromIP(ipAddress);
  } catch (error) {
    console.error('Error in pingAndGetMac:', error);
    return null;
  }
}