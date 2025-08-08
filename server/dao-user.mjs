import db from './db.mjs';
import crypto from 'crypto';

// user table
export const getUser = (email, password) => {
    return new Promise((resolve, reject) => {
        const sql = "SELECT * FROM user WHERE email = ?";
        db.get(sql, [email], (err, row) => {
            if (err){
                reject(err);
            }
            else if (row === undefined){
                resolve({error: "User not found"});
            }
            else{
                const salt = row.salt;
                const dbHashPassword = row.hashPassword;
                const user = {id: row.id, email: row.email, name: row.name};

                
                crypto.scrypt(password, salt, 32, function(err, hashedPassword) {
                    if (err){
                        reject(err);
                    }

                    if (!crypto.timingSafeEqual(Buffer.from(dbHashPassword, 'hex'), hashedPassword)){
                        resolve(false);
                    }
                    else{
                        resolve(user);
                    }
                })

            }
        });
    });
};

export const signup = (name, email, password) => {
    return new Promise((resolve, reject) => {
        const sqlGet = "SELECT * FROM user WHERE email = ?";
        db.get(sqlGet, [email], (err, row) => {
            if (err){
                reject(err);
            }
            else if(row){
                reject({error: "User already exists"});
            }

            /*if user doesn't already exist: create a random salt, then hash the password with the salt, then we insert the email, salt and hashed password into the database*/
            
            else{
                const salt = crypto.randomBytes(16).toString('hex');
                crypto.scrypt(password, salt, 32, (err, computedHash) => {
                    if (err){
                        reject(err);
                    }
                    else{
                        const hashedPassword = computedHash.toString('hex');

                        const sqlInsert = "INSERT INTO user (name, email, salt, hashPassword) VALUES (?, ?, ?, ?)";
                        
                        db.run(sqlInsert, [name, email, salt, hashedPassword], (err) => {
                            if (err){
                                reject(err);
                            }
                            else{
                                resolve();
                            }
                        })
                    }
                }) 
            }
        })
    })
}