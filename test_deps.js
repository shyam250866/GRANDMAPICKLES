try {
    require('express');
    console.log('express loaded');
    require('sqlite3');
    console.log('sqlite3 loaded');
    require('bcrypt');
    console.log('bcrypt loaded');
} catch (e) {
    console.error(e);
}
