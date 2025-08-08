import crypto from 'crypto';

const database_hash = '03a2d302d1a390bcc40755650bd773af2686a078a14beef74a67dcc1c3ab06d0';
const password = 'password';

const saltRounds = 10;

const salt = crypto.randomBytes(saltRounds).toString('hex');
console.log(salt);

crypto.scrypt(password, salt, 32, (err, computed_hash) => {
    console.log(computed_hash) ;
    const equal = crypto.timingSafeEqual(computed_hash, Buffer.from(database_hash, 'hex'));
    console.log(equal);
});