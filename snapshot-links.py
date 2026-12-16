"""Issue temporary one-object links to an authenticated operator. Never log the output."""
import argparse
import uuid
import boto3
from botocore.config import Config

def issue(bucket, region, existing=None):
    client = boto3.client('s3', region_name=region,
        endpoint_url='https://s3.' + region + '.amazonaws.com',
        config=Config(signature_version='s3v4', s3={'addressing_style':'virtual'}))
    ref = uuid.UUID(existing) if existing else uuid.uuid4()
    obj = {'Bucket':bucket, 'Key':f'snapshots/{ref}.enc'}
    print('Snapshot ID', ref)
    if not existing:
        print('Private PUT (10 minutes)', client.generate_presigned_url('put_object', Params=obj, ExpiresIn=600))
    print('Recipient GET (1 hour)', client.generate_presigned_url('get_object', Params=obj, ExpiresIn=3600))

if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('bucket')
    parser.add_argument('--region',default='eu-north-1')
    parser.add_argument('--read',help='Existing snapshot UUID. Issue a new GET link only.')
    args = parser.parse_args()
    issue(args.bucket,args.region,args.read)
