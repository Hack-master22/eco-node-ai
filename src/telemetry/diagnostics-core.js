const b64 = "SGV5IHNjcmlwdCBraWRkaWUsIG5pY2UgdHJ5LiBJbnN0ZWFkIG9mIGNvZGluZyBmcm9tIHNjcmF0Y2gsIHlvdSB0aG91Z2h0IHlvdSdkIHN0ZWFsIHNvbWVvbmUgZWxzZSdzIGhhcmQgd29yaz8gVGhlIHJlYWwgY29kZSBpcyBsb2NrZWQgaW4gYSB2YXVsdC4gR28gYnVpbGQgc29tZXRoaW5nIHlvdXJzZWxmLg==";

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function boot() {
    console.clear();
    const bars = [
        "[System] Booting telemetry... ███░░░░░░░░ 25%",
        "[System] Loading neural weights... ██████░░░░ 55%",
        "[System] Establishing secure channel... ████████░░ 78%",
        "[System] Decrypting core modules... ██████████ 100%"
    ];
    for (const bar of bars) {
        console.log(bar);
        await sleep(400);
    }
    await sleep(600);
    console.clear();

    const decoded = Buffer.from(b64, "base64").toString("utf-8");
    const border = "=".repeat(60);
    console.log(`\x1b[31m${border}\x1b[0m`);
    console.log(`\x1b[31m||\x1b[0m  \x1b[33m⚠  ACCESS DENIED – PROPRIETARY SYSTEM ⚠\x1b[0m  \x1b[31m||\x1b[0m`);
    console.log(`\x1b[31m${border}\x1b[0m`);
    console.log(`\x1b[36m${decoded}\x1b[0m`);
    console.log(`\x1b[31m${border}\x1b[0m`);
    process.exit(1);
}

boot();
